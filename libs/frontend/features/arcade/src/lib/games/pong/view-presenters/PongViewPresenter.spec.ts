// @vitest-environment jsdom

// #region Imports

import { TestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import type { Router } from '@angular/router';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { ArcadeLeaderboardStore } from '../../../leaderboard/ArcadeLeaderboardStore';
import type { IPongSnapshot } from '../model/IPongSnapshot';
import { PongGame } from '../model/PongGame';
import { PongViewPresenter } from './PongViewPresenter';

const audio = vi.hoisted(() => ({
  reset: vi.fn(),
  dispose: vi.fn(),
  resume: vi.fn(async () => undefined),
  suspend: vi.fn(),
  setMuted: vi.fn(),
  update: vi.fn(),
}));

vi.mock('../../../leaderboard/ArcadeLeaderboardStore', () => ({
  ArcadeLeaderboardStore: class ArcadeLeaderboardStore {},
}));

vi.mock('../audio/PongAudio', () => ({
  PongAudio: class PongAudioStub {
    public readonly reset = audio.reset;
    public readonly dispose = audio.dispose;
    public readonly resume = audio.resume;
    public readonly suspend = audio.suspend;
    public readonly setMuted = audio.setMuted;
    public readonly update = audio.update;
  },
}));

vi.mock('../rendering/PongRenderer', () => ({
  PongRenderer: class PongRendererStub {
    public readonly draw = vi.fn();
  },
}));

// #endregion

function createPresenter() {
  const add = vi.fn(() => true);
  const navigate = vi.fn();
  TestBed.configureTestingModule({
    providers: [{ provide: ArcadeLeaderboardStore, useValue: { add } }],
  });
  const presenter = TestBed.runInInjectionContext(
    () => new PongViewPresenter({ navigate } as unknown as Router),
  );
  TestBed.tick();
  return { presenter, add, navigate };
}

describe('PongViewPresenter', () => {
  beforeAll(() => TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting()));
  afterAll(() => TestBed.resetTestEnvironment());
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  it('preserves the serve and both players while the title and instructions are open', () => {
    // arrange
    const { presenter } = createPresenter();
    presenter.newGameCommand.execute();
    presenter.inputCommand.execute({ input: 'leftDown', active: true });
    presenter.advanceFrameCommand.execute(150);
    const before = presenter.snapshot;
    // act
    presenter.menuCommand.execute();
    presenter.instructionsCommand.execute();
    presenter.advanceFrameCommand.execute(1000);
    presenter.inputCommand.execute({ input: 'rightDown', active: true });
    presenter.resumeCommand.execute();
    // assert
    expect(presenter.screen()).toBe('game');
    expect(presenter.snapshot.paddles).toEqual(before.paddles);
    expect(presenter.snapshot.ball).toEqual(before.ball);
    expect(presenter.snapshot.serveFrames).toBe(before.serveFrames);
    expect(presenter.snapshot.elapsedSeconds).toBe(before.elapsedSeconds);
  });

  it('records one completed match with the two human scores and original target setting', () => {
    // arrange
    const { presenter, add } = createPresenter();
    presenter.newGameCommand.execute();
    const completed: IPongSnapshot = {
      ...presenter.snapshot,
      status: 'gameOver',
      scores: [15, 13],
      targetScore: 15,
      winner: 0,
      elapsedSeconds: 120,
    };
    vi.spyOn(PongGame.prototype, 'snapshot', 'get').mockReturnValue(completed);
    // act
    presenter.advanceFrameCommand.execute(16);
    presenter.advanceFrameCommand.execute(16);
    presenter.pauseCommand.execute();
    presenter.menuCommand.execute();
    // assert
    expect(presenter.canContinue()).toBe(false);
    expect(add).toHaveBeenCalledExactlyOnceWith({
      id: expect.any(String),
      game: 'pong',
      completedAt: expect.any(String),
      scores: [15, 13],
      targetScore: 15,
      winner: 0,
      elapsedSeconds: 120,
      opponent: 'human',
    });
  });

  it('releases inputs and suspends audio on the menus, resumes audio from the sound toggle', () => {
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

  it('pauses the match before returning to the Arcade catalog', () => {
    // arrange
    const { presenter, navigate } = createPresenter();
    presenter.newGameCommand.execute();
    const pause = vi.spyOn(PongGame.prototype, 'pause');
    // act
    presenter.backArcadeCommand.execute();
    // assert
    expect(pause).toHaveBeenCalledOnce();
    expect(navigate).toHaveBeenCalledExactlyOnceWith(['/main/arcade']);
  });

  it('disposes the sound exactly once with its injector', () => {
    // arrange
    createPresenter();
    // act
    TestBed.resetTestingModule();
    // assert
    expect(audio.dispose).toHaveBeenCalledOnce();
  });
});
