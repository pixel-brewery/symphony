// @vitest-environment jsdom

// #region Imports

import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import type { Router } from '@angular/router';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { ArcadeGodModeStore } from '../../../god-mode/ArcadeGodModeStore';
import { ArcadeLeaderboardStore } from '../../../leaderboard/ArcadeLeaderboardStore';
import { CaliforniaGamesGame } from '../model/CaliforniaGamesGame';
import type { ICaliforniaGamesSnapshot } from '../model/ICaliforniaGamesSnapshot';
import { CaliforniaGamesViewPresenter } from './CaliforniaGamesViewPresenter';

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

vi.mock('../audio/CaliforniaGamesAudio', () => ({
  CaliforniaGamesAudio: class CaliforniaGamesAudioStub {
    public readonly reset = audio.reset;
    public readonly dispose = audio.dispose;
    public readonly resume = audio.resume;
    public readonly suspend = audio.suspend;
    public readonly setMuted = audio.setMuted;
    public readonly update = audio.update;
  },
}));

vi.mock('../rendering/CaliforniaGamesRenderer', () => ({
  CaliforniaGamesRenderer: class CaliforniaGamesRendererStub {
    public readonly draw = vi.fn();
  },
}));

// #endregion

function createPresenter() {
  const add = vi.fn(() => true);
  const navigate = vi.fn(async () => true);
  TestBed.configureTestingModule({
    providers: [
      { provide: ArcadeGodModeStore, useValue: { enabled: signal(false) } },
      { provide: ArcadeLeaderboardStore, useValue: { add } },
    ],
  });
  const presenter = TestBed.runInInjectionContext(
    () => new CaliforniaGamesViewPresenter({ navigate } as unknown as Router),
  );
  TestBed.tick();
  return { add, navigate, presenter };
}

function keyboard(type: 'keydown' | 'keyup', code: string): KeyboardEvent {
  return new KeyboardEvent(type, { code, bubbles: true, cancelable: true, composed: true });
}

describe('CaliforniaGamesViewPresenter', () => {
  beforeAll(() => TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting()));
  afterAll(() => TestBed.resetTestEnvironment());
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  it('routes both local Lynx controls and advances the original intro into its menu', () => {
    // arrange
    const { presenter } = createPresenter();
    const canvas = presenter.canvas;

    // act
    canvas.onInput('1:a', true);
    canvas.onAdvance(17);
    canvas.onInput('1:a', false);
    canvas.onInput('1:a', true);
    canvas.onAdvance(17);
    canvas.onInput('2:left', true);

    // assert
    expect(presenter.snapshot.phase).toBe('menu');
    expect(presenter.snapshot.players).toBe(1);
    expect(presenter.screen()).toBe('menu');
  });

  it('reroutes cartridge controls from a focused header button but not an editable field', () => {
    // arrange
    const { presenter } = createPresenter();
    const focusRequest = presenter.focusRequest();
    const button = document.createElement('button');
    const input = document.createElement('input');
    document.body.append(button, input);

    // act
    button.focus();
    button.dispatchEvent(keyboard('keydown', 'KeyZ'));
    presenter.canvas.onAdvance(17);
    button.dispatchEvent(keyboard('keyup', 'KeyZ'));
    button.focus();
    button.dispatchEvent(keyboard('keydown', 'KeyX'));
    presenter.canvas.onAdvance(17);
    button.dispatchEvent(keyboard('keyup', 'KeyX'));
    input.focus();
    input.dispatchEvent(keyboard('keydown', 'ArrowDown'));
    presenter.canvas.onAdvance(17);

    // assert
    expect(presenter.snapshot.phase).toBe('menu');
    expect(presenter.snapshot.selectedEvent).toBe('bmx');
    expect(presenter.focusRequest()).toBeGreaterThan(focusRequest);
    button.remove();
    input.remove();
  });

  it('restarts for two players and preserves an existing pause across the instructions', () => {
    // arrange
    const { presenter } = createPresenter();
    presenter.pauseCommand.execute();
    expect(presenter.snapshot.status).toBe('paused');

    // act
    presenter.instructionsCommand.execute();
    presenter.closeInstructionsCommand.execute();
    presenter.togglePlayersCommand.execute();

    // assert
    expect(presenter.players()).toBe(2);
    expect(presenter.snapshot.players).toBe(2);
    expect(presenter.snapshot.phase).toBe('intro');
    expect(presenter.snapshot.status).toBe('running');
    expect(audio.reset).toHaveBeenCalled();
  });

  it('records every completed event result once with the original event duration', () => {
    // arrange
    const { add, presenter } = createPresenter();
    const completed: ICaliforniaGamesSnapshot = {
      ...presenter.snapshot,
      phase: 'event-over',
      resultId: 1,
      currentEvent: 'bmx',
      latestResults: [{ player: 1, event: 'bmx', score: 450 }],
      eventState: {
        kind: 'bmx',
        timer: 12,
        progress: 2800,
        trackLength: 2800,
        obstacles: [],
        riders: [],
      },
    };
    vi.spyOn(CaliforniaGamesGame.prototype, 'snapshot', 'get').mockReturnValue(completed);

    // act
    presenter.advanceFrameCommand.execute(17);
    presenter.advanceFrameCommand.execute(17);

    // assert
    expect(add).toHaveBeenCalledOnce();
    expect(add).toHaveBeenCalledWith({
      id: expect.any(String),
      game: 'california-games',
      completedAt: expect.any(String),
      event: 'bmx',
      score: 450,
      player: 1,
      players: 1,
      elapsedSeconds: 78,
    });
  });

  it('releases inputs and suspends sound on the instructions, resumes audio from the sound toggle', () => {
    // arrange
    const { presenter } = createPresenter();
    TestBed.tick();

    // act
    presenter.toggleSoundCommand.execute();
    TestBed.tick();
    presenter.instructionsCommand.execute();
    TestBed.tick();

    // assert
    expect(audio.resume).toHaveBeenCalledOnce();
    expect(audio.setMuted).toHaveBeenLastCalledWith(true);
    expect(presenter.inputsReleased()).toBe(true);
    expect(audio.suspend).toHaveBeenCalled();
  });

  it('stops rerouting header keys and releases audio resources when the lazy route closes', () => {
    // arrange
    createPresenter();
    const setInput = vi.spyOn(CaliforniaGamesGame.prototype, 'setInput');
    const button = document.createElement('button');
    document.body.append(button);

    // act
    TestBed.resetTestingModule();
    button.dispatchEvent(keyboard('keydown', 'KeyZ'));

    // assert
    expect(setInput).not.toHaveBeenCalled();
    expect(audio.dispose).toHaveBeenCalledOnce();
    button.remove();
  });
});
