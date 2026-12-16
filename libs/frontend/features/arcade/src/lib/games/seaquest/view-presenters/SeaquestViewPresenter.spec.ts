// @vitest-environment jsdom

// #region Imports

import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import type { Router } from '@angular/router';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { ArcadeGodModeStore } from '../../../god-mode/ArcadeGodModeStore';
import { ArcadeLeaderboardStore } from '../../../leaderboard/ArcadeLeaderboardStore';
import type { ISeaquestSnapshot } from '../model/ISeaquestSnapshot';
import { SeaquestGame } from '../model/SeaquestGame';
import { SeaquestViewPresenter } from './SeaquestViewPresenter';

const audio = vi.hoisted(() => ({
  reset: vi.fn(),
  dispose: vi.fn(),
  resume: vi.fn(async () => undefined),
  suspend: vi.fn(),
  setMuted: vi.fn(),
  consume: vi.fn(),
}));

vi.mock('../../../god-mode/ArcadeGodModeStore', () => ({
  ArcadeGodModeStore: class ArcadeGodModeStore {},
}));

vi.mock('../../../leaderboard/ArcadeLeaderboardStore', () => ({
  ArcadeLeaderboardStore: class ArcadeLeaderboardStore {},
}));

vi.mock('../audio/SeaquestAudio', () => ({
  SeaquestAudio: class SeaquestAudioStub {
    public readonly reset = audio.reset;
    public readonly dispose = audio.dispose;
    public readonly resume = audio.resume;
    public readonly suspend = audio.suspend;
    public readonly setMuted = audio.setMuted;
    public readonly consume = audio.consume;
  },
}));

vi.mock('../rendering/SeaquestRenderer', () => ({
  SeaquestRenderer: class SeaquestRendererStub {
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
    () => new SeaquestViewPresenter({ navigate } as unknown as Router),
  );
  TestBed.tick();
  return { presenter, add, navigate };
}

describe('SeaquestViewPresenter', () => {
  beforeAll(() => TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting()));
  afterAll(() => TestBed.resetTestEnvironment());
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  it('preserves the dive through menus and ignores pending console choices on continue', () => {
    // arrange
    const { presenter } = createPresenter();
    presenter.newGameCommand.execute();
    presenter.inputCommand.execute({ input: 'down', active: true });
    presenter.advanceFrameCommand.execute(200);
    const before = presenter.snapshot;

    // act
    presenter.menuCommand.execute();
    presenter.setupForm.players().value.set('2');
    presenter.setupForm.difficultyA().value.set('A');
    presenter.instructionsCommand.execute();
    presenter.advanceFrameCommand.execute(200);
    presenter.resumeCommand.execute();

    // assert
    expect(presenter.screen()).toBe('game');
    expect(presenter.status()).toBe('playing');
    expect(presenter.snapshot.player).toEqual(before.player);
    expect(presenter.snapshot.frame).toBe(before.frame);
    expect(presenter.snapshot.options).toEqual({ players: 1, difficultyA: 'B', difficultyB: 'B' });
  });

  it('starts selected alternating players and resets with active settings', () => {
    // arrange
    const { presenter } = createPresenter();
    presenter.setupForm.players().value.set('2');
    presenter.setupForm.difficultyB().value.set('A');
    presenter.newGameCommand.execute();
    presenter.inputCommand.execute({ input: 'down', active: true });
    presenter.advanceFrameCommand.execute(200);
    presenter.menuCommand.execute();
    presenter.setupForm.players().value.set('1');

    // act
    presenter.resetCommand.execute();

    // assert
    expect(presenter.snapshot).toMatchObject({
      status: 'ready',
      oxygen: 64,
      score: 0,
      options: { players: 2, difficultyB: 'A' },
    });
    expect(presenter.players()).toHaveLength(2);
    expect(presenter.snapshot.frame).toBe(0);
    expect(audio.reset).toHaveBeenCalledTimes(2);
  });

  it('records each finalized player once even when the other player is still playing', () => {
    // arrange
    const { presenter, add } = createPresenter();
    presenter.setupForm.players().value.set('2');
    presenter.newGameCommand.execute();
    const initial = presenter.snapshot;
    const projected: ISeaquestSnapshot = {
      ...initial,
      status: 'playing',
      currentPlayer: 2,
      players: [
        { ...initial.players[0]!, score: 14200, level: 6, elapsedSeconds: 240, outcome: 'lost' },
        initial.players[1]!,
      ],
    };
    const snapshot = vi.spyOn(SeaquestGame.prototype, 'snapshot', 'get').mockReturnValue(projected);

    // act
    presenter.advanceFrameCommand.execute(16);
    presenter.advanceFrameCommand.execute(16);
    snapshot.mockReturnValue({
      ...projected,
      status: 'completed',
      players: [
        projected.players[0]!,
        {
          ...initial.players[1]!,
          score: 999999,
          level: 91,
          elapsedSeconds: 1080,
          outcome: 'completed',
        },
      ],
    });
    presenter.advanceFrameCommand.execute(16);
    presenter.pauseCommand.execute();
    presenter.menuCommand.execute();

    // assert
    expect(add).toHaveBeenCalledTimes(2);
    expect(add).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        game: 'seaquest',
        player: 1,
        score: 14200,
        level: 6,
        outcome: 'lost',
        elapsedSeconds: 240,
      }),
    );
    expect(add).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        game: 'seaquest',
        player: 2,
        score: 999999,
        level: 91,
        outcome: 'completed',
        elapsedSeconds: 1080,
      }),
    );
    expect(presenter.canContinue()).toBe(false);
  });

  it('pauses through the canvas binding, respects mute and suspends audio while paused', () => {
    // arrange
    const { presenter } = createPresenter();
    presenter.newGameCommand.execute();
    presenter.inputCommand.execute({ input: 'down', active: true });
    presenter.advanceFrameCommand.execute(100);
    TestBed.tick();
    audio.suspend.mockClear();

    // act
    presenter.canvas.onPause();
    presenter.toggleSoundCommand.execute();
    TestBed.tick();
    const paused = presenter.snapshot;
    presenter.advanceFrameCommand.execute(200);

    // assert
    expect(presenter.snapshot).toEqual(paused);
    expect(paused.status).toBe('paused');
    expect(audio.setMuted).toHaveBeenLastCalledWith(true);
    expect(audio.resume).not.toHaveBeenCalled();
    expect(presenter.inputsReleased()).toBe(true);
    expect(audio.suspend).toHaveBeenCalled();
  });

  it('pauses the game before returning to the Arcade catalog', () => {
    // arrange
    const { presenter, navigate } = createPresenter();
    presenter.newGameCommand.execute();
    const pause = vi.spyOn(SeaquestGame.prototype, 'pause');

    // act
    presenter.backArcadeCommand.execute();

    // assert
    expect(pause).toHaveBeenCalledOnce();
    expect(navigate).toHaveBeenCalledExactlyOnceWith(['/main/arcade']);
  });

  it('releases held controls and disposes the sound exactly once with its injector', () => {
    // arrange
    createPresenter();
    const releaseInputs = vi.spyOn(SeaquestGame.prototype, 'releaseInputs');

    // act
    TestBed.resetTestingModule();

    // assert
    expect(releaseInputs).toHaveBeenCalledOnce();
    expect(audio.dispose).toHaveBeenCalledOnce();
  });
});
