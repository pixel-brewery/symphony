// @vitest-environment jsdom

// #region Imports

import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import type { Router } from '@angular/router';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { ArcadeGodModeStore } from '../../../god-mode/ArcadeGodModeStore';
import { ArcadeLeaderboardStore } from '../../../leaderboard/ArcadeLeaderboardStore';
import type { IPitfallSnapshot } from '../model/IPitfallSnapshot';
import { PitfallGame } from '../model/PitfallGame';
import { PitfallViewPresenter } from './PitfallViewPresenter';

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

vi.mock('../audio/PitfallAudio', () => ({
  PitfallAudio: class PitfallAudioStub {
    public readonly dispose = audio.dispose;
    public readonly resume = audio.resume;
    public readonly suspend = audio.suspend;
    public readonly setMuted = audio.setMuted;
    public readonly update = audio.update;
  },
}));

vi.mock('../rendering/PitfallRenderer', () => ({
  PitfallRenderer: class PitfallRendererStub {
    public readonly draw = vi.fn();
  },
}));

// #endregion

function createPresenter() {
  const add = vi.fn((entry: unknown) => {
    void entry;
    return true;
  });
  const navigate = vi.fn();
  const godMode = signal(false);
  TestBed.configureTestingModule({
    providers: [
      { provide: ArcadeGodModeStore, useValue: { enabled: godMode } },
      { provide: ArcadeLeaderboardStore, useValue: { add } },
    ],
  });
  const presenter = TestBed.runInInjectionContext(
    () => new PitfallViewPresenter({ navigate } as unknown as Router),
  );
  TestBed.tick();
  return { presenter, add, navigate, godMode };
}

describe('PitfallViewPresenter', () => {
  beforeAll(() => TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting()));
  afterAll(() => TestBed.resetTestEnvironment());
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  it('starts an expedition that waits for directional input before the clock runs', () => {
    // arrange
    const { presenter } = createPresenter();
    // act
    presenter.newGameCommand.execute();
    presenter.advanceFrameCommand.execute(200);
    const waiting = presenter.status();
    presenter.inputCommand.execute({ input: 'right', active: true });
    // assert
    expect(presenter.screen()).toBe('game');
    expect(waiting).toBe('ready');
    expect(presenter.status()).toBe('playing');
    expect(presenter.canContinue()).toBe(true);
  });

  it('preserves the expedition through the title and instructions', () => {
    // arrange
    const { presenter } = createPresenter();
    presenter.newGameCommand.execute();
    presenter.inputCommand.execute({ input: 'right', active: true });
    presenter.advanceFrameCommand.execute(200);
    const before = presenter.snapshot;
    // act
    presenter.menuCommand.execute();
    presenter.instructionsCommand.execute();
    presenter.advanceFrameCommand.execute(1000);
    presenter.inputCommand.execute({ input: 'left', active: true });
    // assert
    expect(presenter.screen()).toBe('instructions');
    expect(presenter.status()).toBe('paused');
    expect(presenter.snapshot.player).toMatchObject({ x: before.player.x, y: before.player.y });
    expect(presenter.snapshot.frame).toBe(before.frame);
    expect(presenter.snapshot.timeRemaining).toBe(before.timeRemaining);
    // act
    presenter.resumeCommand.execute();
    // assert
    expect(presenter.screen()).toBe('game');
    expect(presenter.status()).toBe('playing');
  });

  it('records one finished expedition with its outcome and capped duration', () => {
    // arrange
    const { presenter, add } = createPresenter();
    presenter.newGameCommand.execute();
    const finished: IPitfallSnapshot = {
      ...presenter.snapshot,
      status: 'won',
      terminalReason: 'treasures',
      score: 114000,
      treasuresCollected: 32,
      elapsed: 1500,
    };
    vi.spyOn(PitfallGame.prototype, 'snapshot', 'get').mockReturnValue(finished);
    // act
    presenter.advanceFrameCommand.execute(16);
    presenter.advanceFrameCommand.execute(16);
    presenter.menuCommand.execute();
    // assert
    expect(presenter.canContinue()).toBe(false);
    expect(presenter.terminalReason()).toBe('treasures');
    expect(add).toHaveBeenCalledExactlyOnceWith({
      id: expect.any(String),
      game: 'pitfall',
      score: 114000,
      treasures: 32,
      elapsedSeconds: 1200,
      completedAt: expect.any(String),
      outcome: 'completed',
    });
  });

  it('applies God mode to the simulation', () => {
    // arrange
    const setGodMode = vi.spyOn(PitfallGame.prototype, 'setGodMode');
    const { godMode } = createPresenter();
    // act
    godMode.set(true);
    TestBed.tick();
    // assert
    expect(setGodMode).toHaveBeenLastCalledWith(true);
  });

  it('releases inputs and suspends sound on the menus, resumes audio from the sound toggle', () => {
    // arrange
    const { presenter } = createPresenter();
    presenter.newGameCommand.execute();
    TestBed.tick();
    // act
    presenter.toggleSoundCommand.execute();
    TestBed.tick();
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
    const pause = vi.spyOn(PitfallGame.prototype, 'pause');
    // act
    presenter.backArcadeCommand.execute();
    // assert
    expect(pause).toHaveBeenCalledOnce();
    expect(navigate).toHaveBeenCalledExactlyOnceWith(['/main/arcade']);
  });

  it('releases held controls and disposes the sound exactly once with its injector', () => {
    // arrange
    createPresenter();
    const releaseInputs = vi.spyOn(PitfallGame.prototype, 'releaseInputs');
    // act
    TestBed.resetTestingModule();
    // assert
    expect(releaseInputs).toHaveBeenCalledOnce();
    expect(audio.dispose).toHaveBeenCalledOnce();
  });
});
