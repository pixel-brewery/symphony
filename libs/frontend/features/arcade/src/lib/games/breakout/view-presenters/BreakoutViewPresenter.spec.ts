// @vitest-environment jsdom

// #region Imports

import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import type { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { ArcadeGodModeStore } from '../../../god-mode/ArcadeGodModeStore';
import { ArcadeLeaderboardStore } from '../../../leaderboard/ArcadeLeaderboardStore';
import { BreakoutMenuDialog } from '../services/BreakoutMenuDialog';
import type { BreakoutMenuDialogResult } from '../views/BreakoutMenuDialogResult';
import { BreakoutViewPresenter } from './BreakoutViewPresenter';

const audio = vi.hoisted(() => ({
  dispose: vi.fn(),
  resume: vi.fn(async () => undefined),
  suspend: vi.fn(),
  setMuted: vi.fn(),
  update: vi.fn(),
}));

vi.mock('@pixel-brewery/mosaik-elements-angular', () => ({
  Cancel: { none: () => ({ reason: 'none' }) },
}));

vi.mock('../services/BreakoutMenuDialog', () => ({
  BreakoutMenuDialog: class BreakoutMenuDialog {},
}));

vi.mock('../../../god-mode/ArcadeGodModeStore', () => ({
  ArcadeGodModeStore: class ArcadeGodModeStore {},
}));

vi.mock('../../../leaderboard/ArcadeLeaderboardStore', () => ({
  ArcadeLeaderboardStore: class ArcadeLeaderboardStore {},
}));

vi.mock('../audio/BreakoutAudio', () => ({
  BreakoutAudio: class BreakoutAudioStub {
    public readonly dispose = audio.dispose;
    public readonly resume = audio.resume;
    public readonly suspend = audio.suspend;
    public readonly setMuted = audio.setMuted;
    public readonly update = audio.update;
  },
}));

vi.mock('../rendering/BreakoutRenderer', () => ({
  BreakoutRenderer: class BreakoutRendererStub {
    public readonly draw = vi.fn();
  },
}));

// #endregion

type Settle = (decision: BreakoutMenuDialogResult | undefined) => void;

function createPresenter() {
  const add = vi.fn();
  const navigate = vi.fn();
  const settled: Settle[] = [];
  const closed = new Subject<void>();
  const close = vi.fn(() => closed.next());
  const open = vi.fn((_data: unknown, settle: Settle) => {
    settled.push(settle);
    return { close, closed };
  });
  TestBed.configureTestingModule({
    providers: [
      { provide: BreakoutMenuDialog, useValue: { open } },
      { provide: ArcadeGodModeStore, useValue: { enabled: signal(false) } },
      { provide: ArcadeLeaderboardStore, useValue: { add } },
    ],
  });
  const presenter = TestBed.runInInjectionContext(
    () => new BreakoutViewPresenter({ navigate } as unknown as Router),
  );
  return { presenter, add, navigate, open, close, closed, settled };
}

describe('BreakoutViewPresenter', () => {
  beforeAll(() => TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting()));
  afterAll(() => TestBed.resetTestEnvironment());
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  it('preserves the current ball and cartridge options while menu choices change', () => {
    // arrange
    const { presenter } = createPresenter();
    presenter.newGameCommand.execute();
    presenter.inputCommand.execute({ input: 'fire', active: true });
    presenter.inputCommand.execute({ input: 'fire', active: false });
    presenter.advanceFrameCommand.execute(100);
    const ball = presenter.snapshot.ball;
    const frame = presenter.snapshot.frame;

    // act
    presenter.menuCommand.execute();
    presenter.setupForm.variation().value.set('7');
    presenter.setupForm.players().value.set('4');
    presenter.advanceFrameCommand.execute(200);
    presenter.resumeCommand.execute();

    // assert
    expect(presenter.screen()).toBe('game');
    expect(presenter.status()).toBe('playing');
    expect(presenter.snapshot.frame).toBe(frame);
    expect(presenter.snapshot.ball).toEqual(ball);
    expect(presenter.snapshot.options).toMatchObject({ variation: 1, players: 1 });
    expect(presenter.selectedVariation().id).toBe(7);
    expect(presenter.selectedPlayers()).toBe(4);
  });

  it('starts the selected teams and replays those options even after editing the next match', () => {
    // arrange
    const { presenter } = createPresenter();
    presenter.setupForm.variation().value.set('12');
    presenter.setupForm.players().value.set('4');
    presenter.setupForm.difficultyA().value.set('B');
    presenter.setupForm.difficultyB().value.set('A');
    presenter.newGameCommand.execute();
    presenter.inputCommand.execute({ input: 'secondRight', active: true });
    presenter.advanceFrameCommand.execute(150);

    // act
    presenter.menuCommand.execute();
    presenter.setupForm.players().value.set('1');
    presenter.setupForm.variation().value.set('1');
    presenter.rematchCommand.execute();

    // assert
    expect(presenter.status()).toBe('ready');
    expect(presenter.snapshot.options).toEqual({
      variation: 12,
      players: 4,
      difficultyA: 'B',
      difficultyB: 'A',
    });
    expect(presenter.teams().map((team) => team.players)).toEqual([
      [1, 2],
      [3, 4],
    ]);
    expect(presenter.teams().every((team) => team.ballsRemaining === 5 && team.score === 0)).toBe(
      true,
    );
    expect(presenter.snapshot.frame).toBe(0);
    expect(presenter.snapshot.paddles).toHaveLength(2);
  });

  it('opens the menu after the first render and starts the chosen game on the playfield', async () => {
    // arrange
    const { presenter, open, settled } = createPresenter();
    const focusRequest = presenter.focusRequest();

    // act
    TestBed.tick();
    settled[0]?.({
      action: 'play',
      setup: { variation: '5', players: '2', difficultyA: 'A', difficultyB: 'B' },
    });
    await Promise.resolve();

    // assert
    expect(open).toHaveBeenCalledOnce();
    expect(open.mock.calls[0]?.[0]).toEqual({
      canContinue: false,
      setup: { variation: '1', players: '1', difficultyA: 'A', difficultyB: 'A' },
    });
    expect(presenter.screen()).toBe('game');
    expect(presenter.snapshot.options).toEqual({
      variation: 5,
      players: 2,
      difficultyA: 'A',
      difficultyB: 'B',
    });
    expect(presenter.focusRequest()).toBeGreaterThan(focusRequest);
  });

  it('returns to the Arcade when the first menu is dismissed and resumes a running match later', () => {
    // arrange
    const { presenter, navigate, open, closed, settled } = createPresenter();
    TestBed.tick();

    // act
    settled[0]?.(undefined);

    // assert
    expect(navigate).toHaveBeenCalledExactlyOnceWith(['/main/arcade']);

    // arrange
    closed.next();
    presenter.newGameCommand.execute();

    // act
    presenter.menuCommand.execute();
    settled[1]?.({ action: 'continue' });

    // assert
    expect(open).toHaveBeenCalledTimes(2);
    expect(open.mock.calls[1]?.[0]).toMatchObject({ canContinue: true });
    expect(presenter.screen()).toBe('game');
    expect(presenter.status()).toBe('ready');
  });

  it('releases inputs and suspends sound on the menu, resumes audio from the sound toggle', () => {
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

  it('closes the open menu, ignores its late decision and disposes the sound on destroy', () => {
    // arrange
    const { navigate, close, settled } = createPresenter();
    TestBed.tick();

    // act
    TestBed.resetTestingModule();
    settled[0]?.(undefined);

    // assert
    expect(close).toHaveBeenCalledExactlyOnceWith({ reason: 'none' });
    expect(navigate).not.toHaveBeenCalled();
    expect(audio.dispose).toHaveBeenCalledOnce();
  });
});
