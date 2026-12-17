// @vitest-environment jsdom

// #region Imports

import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import type { Router } from '@angular/router';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { ArcadeGodModeStore } from '../../../god-mode/ArcadeGodModeStore';
import { ArcadeLeaderboardStore } from '../../../leaderboard/ArcadeLeaderboardStore';
import type { IJungleHuntSnapshot } from '../model/IJungleHuntSnapshot';
import { JungleHuntGame } from '../model/JungleHuntGame';
import { JungleHuntViewPresenter } from './JungleHuntViewPresenter';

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

vi.mock('../audio/JungleHuntAudio', () => ({
  JungleHuntAudio: class JungleHuntAudioStub {
    public readonly reset = audio.reset;
    public readonly dispose = audio.dispose;
    public readonly resume = audio.resume;
    public readonly suspend = audio.suspend;
    public readonly setMuted = audio.setMuted;
    public readonly update = audio.update;
  },
}));

vi.mock('../rendering/JungleHuntRenderer', () => ({
  JungleHuntRenderer: class JungleHuntRendererStub {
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
  TestBed.configureTestingModule({
    providers: [
      { provide: ArcadeGodModeStore, useValue: { enabled: signal(false) } },
      { provide: ArcadeLeaderboardStore, useValue: { add } },
    ],
  });
  const presenter = TestBed.runInInjectionContext(
    () => new JungleHuntViewPresenter({ navigate } as unknown as Router),
  );
  TestBed.tick();
  return { presenter, add, navigate };
}

describe('JungleHuntViewPresenter', () => {
  beforeAll(() => TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting()));
  afterAll(() => TestBed.resetTestEnvironment());
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  it('preserves the current stage, timer and player through menus and instructions', () => {
    // arrange
    const { presenter, add } = createPresenter();
    presenter.newGameCommand.execute();
    presenter.advanceFrameCommand.execute(200);
    const before = presenter.snapshot;
    // act
    presenter.menuCommand.execute();
    presenter.instructionsCommand.execute();
    presenter.advanceFrameCommand.execute(250);
    presenter.inputCommand.execute({ input: 'fire', active: true });
    // assert
    expect(presenter.screen()).toBe('instructions');
    expect(presenter.snapshot).toMatchObject({
      status: 'paused',
      frame: before.frame,
      player: before.player,
      timer: before.timer,
    });
    expect(add).not.toHaveBeenCalled();
    // act
    presenter.resumeCommand.execute();
    // assert
    expect(presenter.snapshot.status).toBe('playing');
    expect(presenter.snapshot.player).toEqual(before.player);
  });

  it('changes skill only for a fresh game and resets all run state', () => {
    // arrange
    const { presenter, add } = createPresenter();
    presenter.newGameCommand.execute();
    presenter.advanceFrameCommand.execute(250);
    presenter.menuCommand.execute();
    // act
    presenter.selectSkillCommand.execute();
    presenter.resumeCommand.execute();
    // assert
    expect(presenter.snapshot.options.skill).toBe(1);
    // act
    presenter.newGameCommand.execute();
    // assert
    expect(presenter.snapshot).toMatchObject({
      frame: 0,
      options: { skill: 2 },
      score: 0,
      lives: 5,
      timer: 500,
      stage: 'vines',
    });
    expect(add).not.toHaveBeenCalled();
  });

  it('records an ended run once and never records an ordinary menu visit', () => {
    // arrange
    const { presenter, add } = createPresenter();
    presenter.newGameCommand.execute();
    presenter.menuCommand.execute();
    expect(add).not.toHaveBeenCalled();
    // act
    presenter.endGameCommand.execute();
    presenter.advanceFrameCommand.execute(16);
    presenter.pauseCommand.execute();
    presenter.menuCommand.execute();
    // assert
    expect(add).toHaveBeenCalledOnce();
    expect(add).toHaveBeenCalledWith({
      id: expect.any(String),
      game: 'jungle-hunt',
      completedAt: expect.any(String),
      score: 0,
      level: 1,
      player: 1,
      elapsedSeconds: 0,
      outcome: 'lost',
    });
    expect(presenter.canContinue()).toBe(false);
  });

  it('records final scores for each run after a rescue and later reset independently', () => {
    // arrange
    const { presenter, add } = createPresenter();
    presenter.newGameCommand.execute();
    const completed: IJungleHuntSnapshot = {
      ...presenter.snapshot,
      status: 'gameOver',
      outcome: 'completed',
      score: 16500,
      level: 2,
      rescues: 1,
      elapsed: 123,
    };
    const snapshot = vi
      .spyOn(JungleHuntGame.prototype, 'snapshot', 'get')
      .mockReturnValue(completed);
    // act
    presenter.advanceFrameCommand.execute(16);
    presenter.advanceFrameCommand.execute(16);
    // assert
    expect(add).toHaveBeenCalledOnce();
    expect(add.mock.calls[0]?.[0]).toMatchObject({
      score: 16500,
      level: 2,
      player: 1,
      elapsedSeconds: 123,
      outcome: 'completed',
    });
    // act
    snapshot.mockRestore();
    presenter.newGameCommand.execute();
    presenter.endGameCommand.execute();
    // assert
    expect(add).toHaveBeenCalledTimes(2);
  });

  it('releases inputs and suspends sound on menus, resumes audio from the sound toggle', () => {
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

  it('pauses the run before returning to the Arcade catalog', () => {
    // arrange
    const { presenter, navigate } = createPresenter();
    presenter.newGameCommand.execute();
    const pause = vi.spyOn(JungleHuntGame.prototype, 'pause');
    // act
    presenter.backArcadeCommand.execute();
    // assert
    expect(pause).toHaveBeenCalledOnce();
    expect(navigate).toHaveBeenCalledExactlyOnceWith(['/main/arcade']);
  });

  it('releases held inputs and disposes the sound exactly once with its injector', () => {
    // arrange
    createPresenter();
    const releaseInputs = vi.spyOn(JungleHuntGame.prototype, 'releaseInputs');
    // act
    TestBed.resetTestingModule();
    // assert
    expect(releaseInputs).toHaveBeenCalledOnce();
    expect(audio.dispose).toHaveBeenCalledOnce();
  });
});
