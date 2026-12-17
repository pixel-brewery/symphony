// @vitest-environment jsdom

// #region Imports

import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import type { Router } from '@angular/router';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { ArcadeGodModeStore } from '../../../god-mode/ArcadeGodModeStore';
import { ArcadeLeaderboardStore } from '../../../leaderboard/ArcadeLeaderboardStore';
import type { IRiverRaidSnapshot } from '../model/IRiverRaidSnapshot';
import { RiverRaidGame } from '../model/RiverRaidGame';
import { RiverRaidViewPresenter } from './RiverRaidViewPresenter';

const audio = vi.hoisted(() => ({
  reset: vi.fn(),
  dispose: vi.fn(),
  resume: vi.fn(async () => undefined),
  suspend: vi.fn(),
  setMuted: vi.fn(),
  update: vi.fn(),
}));

vi.mock('../../../god-mode/ArcadeGodModeStore', () => ({
  ArcadeGodModeStore: class ArcadeGodModeStore {},
}));

vi.mock('../../../leaderboard/ArcadeLeaderboardStore', () => ({
  ArcadeLeaderboardStore: class ArcadeLeaderboardStore {},
}));

vi.mock('../audio/RiverRaidAudio', () => ({
  RiverRaidAudio: class RiverRaidAudioStub {
    public readonly reset = audio.reset;
    public readonly dispose = audio.dispose;
    public readonly resume = audio.resume;
    public readonly suspend = audio.suspend;
    public readonly setMuted = audio.setMuted;
    public readonly update = audio.update;
  },
}));

vi.mock('../rendering/RiverRaidRenderer', () => ({
  RiverRaidRenderer: class RiverRaidRendererStub {
    public readonly draw = vi.fn();
  },
}));

// #endregion

function createPresenter() {
  const add = vi.fn(() => true);
  const navigate = vi.fn();
  TestBed.configureTestingModule({
    providers: [
      { provide: ArcadeGodModeStore, useValue: { enabled: signal(false) } },
      { provide: ArcadeLeaderboardStore, useValue: { add } },
    ],
  });
  const presenter = TestBed.runInInjectionContext(
    () => new RiverRaidViewPresenter({ navigate } as unknown as Router),
  );
  TestBed.tick();
  return { presenter, add, navigate };
}

describe('RiverRaidViewPresenter', () => {
  beforeAll(() => TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting()));
  afterAll(() => TestBed.resetTestEnvironment());
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  it('preserves the current flight through title and instructions and resumes it', () => {
    // arrange
    const { presenter } = createPresenter();
    presenter.newGameCommand.execute();
    presenter.inputCommand.execute({ input: 'up', active: true });
    presenter.advanceFrameCommand.execute(150);
    const before = presenter.snapshot;

    // act
    presenter.menuCommand.execute();
    presenter.instructionsCommand.execute();
    presenter.advanceFrameCommand.execute(250);
    presenter.inputCommand.execute({ input: 'left', active: true });

    // assert
    expect(presenter.snapshot).toMatchObject({
      status: 'paused',
      fuel: before.fuel,
      bottom: before.bottom,
      x: before.x,
      score: before.score,
    });
    expect(presenter.canContinue()).toBe(true);

    // act
    presenter.resumeCommand.execute();

    // assert
    expect(presenter.status()).toBe('playing');
    expect(presenter.screen()).toBe('game');
  });

  it('applies selected console switches only to a new game and resets player state', () => {
    // arrange
    const { presenter } = createPresenter();
    presenter.newGameCommand.execute();
    presenter.playersCommand.execute(2);
    presenter.difficultyCommand.execute(0);

    // assert
    expect(presenter.snapshot.options).toEqual({ players: 1, difficulty: ['b', 'b'] });

    // act
    presenter.newGameCommand.execute();

    // assert
    expect(presenter.snapshot.options).toEqual({ players: 2, difficulty: ['a', 'b'] });
    expect(presenter.snapshot).toMatchObject({
      status: 'ready',
      player: 1,
      score: 0,
      reserves: 3,
      fuel: 1,
    });
  });

  it('records each finalized pilot exactly once even while the other pilot is still playing', () => {
    // arrange
    const { presenter, add } = createPresenter();
    presenter.playersCommand.execute(2);
    presenter.newGameCommand.execute();
    const completed: IRiverRaidSnapshot = {
      ...presenter.snapshot,
      status: 'playing',
      results: [{ player: 1, score: 15980, level: 7, elapsedSeconds: 430, outcome: 'lost' }],
    };
    const snapshot = vi
      .spyOn(RiverRaidGame.prototype, 'snapshot', 'get')
      .mockReturnValue(completed);

    // act
    presenter.advanceFrameCommand.execute(16);
    presenter.menuCommand.execute();
    presenter.resumeCommand.execute();
    presenter.advanceFrameCommand.execute(16);

    // assert
    expect(add).toHaveBeenCalledOnce();
    expect(add).toHaveBeenCalledWith({
      ...completed.results[0],
      game: 'river-raid',
      id: expect.any(String),
      completedAt: expect.any(String),
    });

    // act
    snapshot.mockReturnValue({
      ...completed,
      status: 'ended',
      results: [
        ...completed.results,
        { player: 2, score: 300, level: 2, elapsedSeconds: 94, outcome: 'lost' },
      ],
    });
    presenter.advanceFrameCommand.execute(16);
    presenter.advanceFrameCommand.execute(16);

    // assert
    expect(add).toHaveBeenCalledTimes(2);
    expect(presenter.canContinue()).toBe(false);
  });

  it('releases inputs and suspends audio on the menus, resumes audio from the sound toggle', () => {
    // arrange
    const { presenter } = createPresenter();
    presenter.newGameCommand.execute();
    TestBed.tick();
    presenter.toggleSoundCommand.execute();
    TestBed.tick();
    audio.suspend.mockClear();

    // act
    presenter.menuCommand.execute();
    TestBed.tick();

    // assert
    expect(audio.resume).toHaveBeenCalledOnce();
    expect(audio.setMuted).toHaveBeenLastCalledWith(true);
    expect(presenter.inputsReleased()).toBe(true);
    expect(audio.suspend).toHaveBeenCalled();
  });

  it('pauses the flight before returning to the Arcade catalog', () => {
    // arrange
    const { presenter, navigate } = createPresenter();
    presenter.newGameCommand.execute();
    const pause = vi.spyOn(RiverRaidGame.prototype, 'pause');

    // act
    presenter.backArcadeCommand.execute();

    // assert
    expect(pause).toHaveBeenCalledOnce();
    expect(navigate).toHaveBeenCalledExactlyOnceWith(['/main/arcade']);
  });

  it('releases held controls and disposes the sound exactly once with its injector', () => {
    // arrange
    createPresenter();
    const releaseInputs = vi.spyOn(RiverRaidGame.prototype, 'releaseInputs');

    // act
    TestBed.resetTestingModule();

    // assert
    expect(releaseInputs).toHaveBeenCalledOnce();
    expect(audio.dispose).toHaveBeenCalledOnce();
  });
});
