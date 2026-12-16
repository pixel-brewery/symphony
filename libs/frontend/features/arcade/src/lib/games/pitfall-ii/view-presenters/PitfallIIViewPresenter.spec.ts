// @vitest-environment jsdom

// #region Imports

import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import type { Router } from '@angular/router';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { ArcadeGodModeStore } from '../../../god-mode/ArcadeGodModeStore';
import { ArcadeLeaderboardStore } from '../../../leaderboard/ArcadeLeaderboardStore';
import type { IPitfallIISnapshot } from '../model/IPitfallIISnapshot';
import { PitfallIIGame } from '../model/PitfallIIGame';
import { PitfallIIViewPresenter } from './PitfallIIViewPresenter';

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

vi.mock('../audio/PitfallIIAudio', () => ({
  PitfallIIAudio: class PitfallIIAudioStub {
    public readonly reset = audio.reset;
    public readonly dispose = audio.dispose;
    public readonly resume = audio.resume;
    public readonly suspend = audio.suspend;
    public readonly setMuted = audio.setMuted;
    public readonly update = audio.update;
  },
}));

vi.mock('../rendering/PitfallIIRenderer', () => ({
  PitfallIIRenderer: class PitfallIIRendererStub {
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
    () => new PitfallIIViewPresenter({ navigate } as unknown as Router),
  );
  TestBed.tick();
  return { presenter, add, navigate };
}

describe('PitfallIIViewPresenter', () => {
  beforeAll(() => TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting()));
  afterAll(() => TestBed.resetTestEnvironment());
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  it('pauses menus and continues the same expedition without advancing its player or score', () => {
    // arrange
    const { presenter } = createPresenter();
    presenter.newGameCommand.execute();
    presenter.inputCommand.execute({ input: 'right', active: true });
    presenter.advanceFrameCommand.execute(150);
    presenter.inputCommand.execute({ input: 'right', active: false });
    const beforeMenu = presenter.snapshot;

    // act
    presenter.menuCommand.execute();
    presenter.instructionsCommand.execute();
    presenter.advanceFrameCommand.execute(1000);
    presenter.inputCommand.execute({ input: 'left', active: true });

    // assert
    expect(presenter.screen()).toBe('instructions');
    expect(presenter.status()).toBe('paused');
    expect(presenter.canContinue()).toBe(true);
    expect(presenter.snapshot).toMatchObject({
      player: beforeMenu.player,
      elapsed: beforeMenu.elapsed,
      totalFrames: beforeMenu.totalFrames,
      score: beforeMenu.score,
      goldCollected: beforeMenu.goldCollected,
      objectives: beforeMenu.objectives,
    });

    // act
    presenter.resumeCommand.execute();

    // assert
    expect(presenter.screen()).toBe('game');
    expect(presenter.status()).toBe('playing');
    expect(presenter.snapshot.player).toEqual(beforeMenu.player);
    expect(presenter.snapshot.totalFrames).toBe(beforeMenu.totalFrames);
  });

  it('starts a fresh expedition from the menu and waits for joystick input again', () => {
    // arrange
    const { presenter } = createPresenter();
    presenter.newGameCommand.execute();
    const initial = presenter.snapshot;
    presenter.inputCommand.execute({ input: 'right', active: true });
    presenter.advanceFrameCommand.execute(200);
    presenter.menuCommand.execute();

    // act
    presenter.newGameCommand.execute();

    // assert
    expect(presenter.screen()).toBe('game');
    expect(presenter.status()).toBe('ready');
    expect(presenter.snapshot).toMatchObject({
      score: initial.score,
      elapsed: 0,
      totalFrames: 0,
      goldCollected: 0,
      player: initial.player,
      objectives: initial.objectives,
    });
    expect(presenter.hasExpedition()).toBe(true);
  });

  it('records each completed expedition once with its full score, gold and elapsed time', () => {
    // arrange
    const { presenter, add } = createPresenter();
    presenter.newGameCommand.execute();
    const completed: IPitfallIISnapshot = {
      ...presenter.snapshot,
      status: 'won',
      score: 189000,
      goldCollected: 26,
      elapsed: 1450,
      objectives: { rhonda: true, quickclaw: true, diamond: true, rat: true },
    };
    const snapshot = vi.spyOn(PitfallIIGame.prototype, 'snapshot', 'get');
    snapshot.mockReturnValue(completed);

    // act
    presenter.advanceFrameCommand.execute(16);
    presenter.advanceFrameCommand.execute(16);
    presenter.pauseCommand.execute();
    presenter.menuCommand.execute();
    presenter.resumeCommand.execute();

    // assert
    expect(presenter.canContinue()).toBe(false);
    expect(add).toHaveBeenCalledExactlyOnceWith({
      id: expect.any(String),
      game: 'pitfall-ii',
      completedAt: expect.any(String),
      score: 189000,
      goldCollected: 26,
      elapsedSeconds: 1450,
      outcome: 'completed',
    });

    // act
    snapshot.mockRestore();
    presenter.newGameCommand.execute();
    vi.spyOn(PitfallIIGame.prototype, 'snapshot', 'get').mockReturnValue(completed);
    presenter.advanceFrameCommand.execute(16);

    // assert
    expect(add).toHaveBeenCalledTimes(2);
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

  it('pauses the expedition before returning to the Arcade catalog', () => {
    // arrange
    const { presenter, navigate } = createPresenter();
    presenter.newGameCommand.execute();
    const pause = vi.spyOn(PitfallIIGame.prototype, 'pause');

    // act
    presenter.backArcadeCommand.execute();

    // assert
    expect(pause).toHaveBeenCalledOnce();
    expect(navigate).toHaveBeenCalledExactlyOnceWith(['/main/arcade']);
  });

  it('releases held controls and disposes the sound exactly once with its injector', () => {
    // arrange
    createPresenter();
    const releaseInputs = vi.spyOn(PitfallIIGame.prototype, 'releaseInputs');

    // act
    TestBed.resetTestingModule();

    // assert
    expect(releaseInputs).toHaveBeenCalledOnce();
    expect(audio.dispose).toHaveBeenCalledOnce();
  });
});
