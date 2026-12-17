// @vitest-environment jsdom

// #region Imports

import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import type { Router } from '@angular/router';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { ArcadeGodModeStore } from '../../../god-mode/ArcadeGodModeStore';
import { ArcadeLeaderboardStore } from '../../../leaderboard/ArcadeLeaderboardStore';
import type { IBoxingSnapshot } from '../model/IBoxingSnapshot';
import { RealsportsBoxingGame } from '../model/RealsportsBoxingGame';
import { RealsportsBoxingViewPresenter } from './RealsportsBoxingViewPresenter';

const audio = vi.hoisted(() => ({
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

vi.mock('../audio/RealsportsBoxingAudio', () => ({
  RealsportsBoxingAudio: class RealsportsBoxingAudioStub {
    public readonly dispose = audio.dispose;
    public readonly resume = audio.resume;
    public readonly suspend = audio.suspend;
    public readonly setMuted = audio.setMuted;
    public readonly update = audio.update;
  },
}));

vi.mock('../rendering/RealsportsBoxingRenderer', () => ({
  RealsportsBoxingRenderer: class RealsportsBoxingRendererStub {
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
    () => new RealsportsBoxingViewPresenter({ navigate } as unknown as Router),
  );
  TestBed.tick();
  return { presenter, add, navigate };
}

describe('RealsportsBoxingViewPresenter', () => {
  beforeAll(() => TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting()));
  afterAll(() => TestBed.resetTestEnvironment());
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  it('starts the selected matchup and refuses to start two identical contenders', () => {
    // arrange
    const { presenter } = createPresenter();
    presenter.setup.players().value.set(2);
    presenter.setup.secondContender().value.set('iron-fists');

    // act
    presenter.startCommand.execute();

    // assert
    expect(presenter.startCommand.canExecute()).toBe(false);
    expect(presenter.screen()).toBe('intro');
    expect(presenter.hasMatch()).toBe(false);

    // act
    presenter.setup.secondContender().value.set('macho-man');
    presenter.startCommand.execute();

    // assert
    expect(presenter.screen()).toBe('game');
    expect(presenter.status()).toBe('ready');
    expect(presenter.matchOptions()).toEqual({
      players: 2,
      difficulty: 'B',
      contenders: ['iron-fists', 'macho-man'],
    });
  });

  it('pauses the match behind the title and resumes the same round', () => {
    // arrange
    const { presenter } = createPresenter();
    presenter.startCommand.execute();
    presenter.advanceFrameCommand.execute(200);
    const before = presenter.snapshot;

    // act
    presenter.menuCommand.execute();
    presenter.instructionsCommand.execute();
    presenter.advanceFrameCommand.execute(1000);

    // assert
    expect(presenter.screen()).toBe('instructions');
    expect(presenter.status()).toBe('paused');
    expect(presenter.canContinue()).toBe(true);
    expect(presenter.snapshot.frame).toBe(before.frame);

    // act
    presenter.resumeCommand.execute();

    // assert
    expect(presenter.screen()).toBe('game');
    expect(presenter.status()).toBe(before.status);
    expect(presenter.snapshot.fighters).toEqual(before.fighters);
  });

  it('records one completed match with its options and result', () => {
    // arrange
    const { presenter, add } = createPresenter();
    presenter.startCommand.execute();
    const completed: IBoxingSnapshot = {
      ...presenter.snapshot,
      status: 'celebration',
      result: { winner: 0, reason: 'knockout', scores: [42, 17], round: 3 },
    };
    vi.spyOn(RealsportsBoxingGame.prototype, 'snapshot', 'get').mockReturnValue(completed);

    // act
    presenter.advanceFrameCommand.execute(16);
    presenter.advanceFrameCommand.execute(16);
    presenter.menuCommand.execute();

    // assert
    expect(presenter.canContinue()).toBe(false);
    expect(add).toHaveBeenCalledExactlyOnceWith({
      id: expect.any(String),
      game: 'realsports-boxing',
      completedAt: expect.any(String),
      players: 1,
      difficulty: 'B',
      contenders: ['iron-fists', 'jabbin-jack'],
      winner: 0,
      reason: 'knockout',
      scores: [42, 17],
      round: 3,
    });
  });

  it('releases inputs and suspends audio on the menus, resumes audio from the sound toggle', () => {
    // arrange
    const { presenter } = createPresenter();
    presenter.startCommand.execute();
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

  it('pauses the match before returning to the Arcade catalog', () => {
    // arrange
    const { presenter, navigate } = createPresenter();
    presenter.startCommand.execute();
    const pause = vi.spyOn(RealsportsBoxingGame.prototype, 'pause');

    // act
    presenter.backArcadeCommand.execute();

    // assert
    expect(pause).toHaveBeenCalledOnce();
    expect(navigate).toHaveBeenCalledExactlyOnceWith(['/main/arcade']);
  });

  it('releases both joysticks and disposes the sound exactly once with its injector', () => {
    // arrange
    createPresenter();
    const releaseInputs = vi.spyOn(RealsportsBoxingGame.prototype, 'releaseInputs');

    // act
    TestBed.resetTestingModule();

    // assert
    expect(releaseInputs).toHaveBeenCalledOnce();
    expect(audio.dispose).toHaveBeenCalledOnce();
  });
});
