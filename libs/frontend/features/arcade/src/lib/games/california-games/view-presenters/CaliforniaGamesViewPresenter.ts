// #region Imports

import { DOCUMENT } from '@angular/common';
import { computed, DestroyRef, effect, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { command, type Command, ViewPresenter } from '@pixel-brewery/presenter-angular';
import { ArcadeGodModeStore } from '../../../god-mode/ArcadeGodModeStore';
import { ArcadeLeaderboardStore } from '../../../leaderboard/ArcadeLeaderboardStore';
import type { IArcadeCanvasBinding } from '../../shared/browser/IArcadeCanvasBinding';
import { CaliforniaGamesAudio } from '../audio/CaliforniaGamesAudio';
import { CaliforniaGamesGame } from '../model/CaliforniaGamesGame';
import type { CaliforniaGamesInput } from '../model/CaliforniaGamesInput';
import type { ICaliforniaGamesSnapshot } from '../model/ICaliforniaGamesSnapshot';
import { CaliforniaGamesRenderer } from '../rendering/CaliforniaGamesRenderer';

// #endregion

type CaliforniaGamesControl = `${1 | 2}:${CaliforniaGamesInput}`;

const INPUTS: Readonly<Record<string, CaliforniaGamesControl>> = {
  ArrowLeft: '1:left',
  ArrowRight: '1:right',
  ArrowUp: '1:up',
  ArrowDown: '1:down',
  KeyZ: '1:a',
  KeyX: '1:b',
  KeyQ: '1:option1',
  KeyE: '1:option2',
  KeyA: '2:left',
  KeyD: '2:right',
  KeyW: '2:up',
  KeyS: '2:down',
  KeyF: '2:a',
  KeyG: '2:b',
  KeyR: '2:option1',
  KeyT: '2:option2',
};

const EVENT_SECONDS = {
  bmx: 90,
  surfing: 90,
  'half-pipe': 75,
  'foot-bag': 90,
} as const;

const HEADER_CONTROL_TARGETS =
  'button, a, [role="button"], [role="switch"], mosaik-button, mosaik-toggle-switch';
const EDITABLE_OR_DIALOG_TARGETS =
  'input, textarea, select, [contenteditable], [role="dialog"], mosaik-searchbox, mosaik-text-box, mosaik-number-box, mosaik-select';

/**
 * Owns the complete California Games cartridge flow: the running game, instructions, sound, the
 * leaderboard records, cartridge keys pressed on focused header controls and the canvas binding the
 * View's playfield directive drives.
 *
 * @public
 */
@Injectable()
export class CaliforniaGamesViewPresenter extends ViewPresenter {
  // #region Fields

  private readonly _game = new CaliforniaGamesGame();
  private readonly _renderer = new CaliforniaGamesRenderer();
  private readonly _audio = new CaliforniaGamesAudio();
  private readonly _document = inject(DOCUMENT);
  private readonly _leaderboard = inject(ArcadeLeaderboardStore);
  private readonly _reroutedKeys = new Set<string>();
  private readonly _keyDownListener = (event: KeyboardEvent): void => this.onKeyDown(event);
  private readonly _keyUpListener = (event: KeyboardEvent): void => this.onKeyUp(event);
  private readonly _focusRequest = signal(0);
  private _recordedResultId = 0;
  private _resumeAfterInstructions = false;

  /** The latest immutable game frame. @public @readonly */
  public readonly state = signal<ICaliforniaGamesSnapshot>(this._game.snapshot);

  /** The number of local players for the next cartridge restart. @public @readonly */
  public readonly players = signal<1 | 2>(1);

  /** Whether the instructions cover the playfield. @public @readonly */
  public readonly instructionsVisible = signal(false);

  /** The visible screen: title, event menu, the running event or the instructions. @public @readonly */
  public readonly screen = computed<'intro' | 'menu' | 'game' | 'instructions'>(() => {
    if (this.instructionsVisible()) return 'instructions';
    if (this.state().phase === 'intro' || this.state().phase === 'title') return 'intro';
    return this.state().phase === 'menu' ? 'menu' : 'game';
  });

  /** Whether the playfield canvas could be created. @public @readonly */
  public readonly screenAvailable = signal(true);

  /** Whether sound is muted. @public @readonly */
  public readonly soundMuted = signal(false);

  /** The primary player's movement in the running event, for accessibility and checks. @public @readonly */
  public readonly controlMetric = computed(() => {
    const state = this.state().eventState;
    if (!state) return 0;
    switch (state.kind) {
      case 'bmx':
        return Math.round(state.riders[0]?.progress ?? 0);
      case 'surfing':
        return state.surfers[0]?.rideFrames ?? 0;
      case 'half-pipe':
        return Math.round(Math.abs(state.skaters[0]?.velocity ?? 0) * 10_000);
      case 'foot-bag':
        return state.playersState[0]?.score ?? 0;
    }
  });

  /** The primary player's pose in the running event, for accessibility and checks. @public @readonly */
  public readonly primaryPose = computed(() => {
    const state = this.state().eventState;
    if (!state) return 'none';
    switch (state.kind) {
      case 'bmx':
        return state.riders[0]?.pose ?? 'none';
      case 'surfing':
        return state.surfers[0]?.pose ?? 'none';
      case 'half-pipe':
        return state.skaters[0]?.pose ?? 'none';
      case 'foot-bag':
        return state.playersState[0]?.pose ?? 'none';
    }
  });

  /** Whether the playfield must let go of every held key: on the instructions and while paused. @public @readonly */
  public readonly inputsReleased = computed(
    () => this.instructionsVisible() || this.state().status === 'paused',
  );

  /** Callbacks the playfield directive hands to the shared canvas controller. @public @readonly */
  public readonly canvas: IArcadeCanvasBinding<CaliforniaGamesControl>;

  /** Returns to the Arcade catalog. @public @readonly */
  public readonly backArcadeCommand: Command<void>;

  /** Restarts the opening sequence for the configured number of players. @public @readonly */
  public readonly newGameCommand = command<void>(() => {
    this._audio.reset();
    this._game.startNewGame({ players: this.players() });
    this._recordedResultId = this._game.snapshot.resultId;
    this._resumeAfterInstructions = false;
    this.instructionsVisible.set(false);
    this.projectSnapshot();
    this.focusScreen();
  });

  /** Switches between one and two players and restarts the cartridge. @public @readonly */
  public readonly togglePlayersCommand = command<void>(() => {
    this.players.update((players) => (players === 1 ? 2 : 1));
    this.newGameCommand.execute();
  });

  /** Opens the instructions, pausing a running game. @public @readonly */
  public readonly instructionsCommand = command<void>(() => {
    this._resumeAfterInstructions = this.state().status === 'running';
    if (this._resumeAfterInstructions) this._game.togglePause();
    this.instructionsVisible.set(true);
    this.projectSnapshot();
  });

  /** Closes the instructions and returns to the preserved cartridge phase. @public @readonly */
  public readonly closeInstructionsCommand = command<void>(() => {
    this.instructionsVisible.set(false);
    if (this._resumeAfterInstructions && this.state().status === 'paused') this._game.togglePause();
    this._resumeAfterInstructions = false;
    this.projectSnapshot();
    this.focusScreen();
  });

  /** Presses the cartridge Pause key. @public @readonly */
  public readonly pauseCommand = command<void>(() => {
    this._game.pressPause();
    this.projectSnapshot();
  });

  /** Advances the game while the playfield is visible. @public @readonly */
  public readonly advanceFrameCommand = command<number>((elapsed) => {
    if (this.instructionsVisible()) return;
    this._game.update(elapsed);
    this.projectSnapshot();
  });

  /** Presses or releases one local player's Lynx control. @public @readonly */
  public readonly inputCommand = command<{
    control: CaliforniaGamesControl;
    active: boolean;
  }>((value) => {
    const [player, input] = value.control.split(':') as [string, CaliforniaGamesInput];
    this._game.setInput(player === '1' ? 1 : 2, input, value.active);
  });

  /** Releases every held Lynx control. @public @readonly */
  public readonly releaseInputsCommand = command<void>(() => {
    this._reroutedKeys.clear();
    this._game.releaseInputs();
  });

  /** Pauses a running game without applying an option-button chord. @public @readonly */
  public readonly focusLostCommand = command<void>(() => {
    if (this.state().status === 'running') this._game.togglePause();
    this.projectSnapshot();
  });

  /** Mutes or unmutes sound and resumes audio for a running game. @public @readonly */
  public readonly toggleSoundCommand = command<void>(() => {
    this.soundMuted.update((muted) => !muted);
    this.enableAudio();
  });

  /** Reports that the playfield canvas is unavailable. @public @readonly */
  public readonly screenUnavailableCommand = command<void>(() => this.screenAvailable.set(false));

  /**
   * Changes whenever the playfield should take keyboard focus back; the canvas directive then
   * focuses it and unlocks audio during play.
   *
   * @public
   * @readonly
   */
  public readonly focusRequest = this._focusRequest.asReadonly();

  // #endregion

  // #region Ctor

  /** Connects navigation, God mode, header key rerouting, sound and the canvas callbacks. @public */
  public constructor(router: Router) {
    super();
    const godMode = inject(ArcadeGodModeStore);
    this._document.addEventListener('keydown', this._keyDownListener, true);
    this._document.addEventListener('keyup', this._keyUpListener, true);
    this.backArcadeCommand = command<void>(() => {
      if (this._game.snapshot.status === 'running') this._game.togglePause();
      void router.navigate(['/main/arcade']);
    });
    this.canvas = {
      inputs: INPUTS,
      isActive: () => !this.instructionsVisible(),
      onAdvance: (elapsed) => this.advanceFrameCommand.execute(elapsed),
      onDraw: (context, surface) => {
        const snapshot = this.state();
        this._renderer.draw(context, snapshot, surface);
        this._audio.update(snapshot);
        surface.dataset['phase'] = snapshot.phase;
        surface.dataset['event'] = snapshot.currentEvent ?? snapshot.selectedEvent;
        surface.dataset['flipped'] = String(snapshot.flipped);
      },
      onInput: (control, active) => this.inputCommand.execute({ control, active }),
      onReleaseInputs: () => this.releaseInputsCommand.execute(),
      onPause: () => this.focusLostCommand.execute(),
      onTogglePause: () => this.pauseCommand.execute(),
      onAudioResume: () => this.enableAudio(),
      onAudioSuspend: () => this._audio.suspend(),
      onUnavailable: () => this.screenUnavailableCommand.execute(),
    };
    effect(() => this._game.setGodMode(godMode.enabled()));
    effect(() => this._audio.setMuted(this.soundMuted()));
    effect(() => {
      if (this.inputsReleased()) this._audio.suspend();
    });
    inject(DestroyRef).onDestroy(() => {
      this._document.removeEventListener('keydown', this._keyDownListener, true);
      this._document.removeEventListener('keyup', this._keyUpListener, true);
      this._game.releaseInputs();
      this._audio.dispose();
    });
  }

  // #endregion

  // #region Properties

  /** The latest immutable game frame. @public */
  public get snapshot(): ICaliforniaGamesSnapshot {
    return this.state();
  }

  // #endregion

  // #region Methods

  private focusScreen(): void {
    this._focusRequest.update((request) => request + 1);
  }

  private enableAudio(): void {
    if (!this.instructionsVisible() && this.state().status === 'running') void this._audio.resume();
  }

  private onKeyDown(event: KeyboardEvent): void {
    if (
      event.repeat ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      this.instructionsVisible() ||
      !this.shouldReroute(event)
    )
      return;
    const control = INPUTS[event.code];
    const pause = event.code === 'KeyP' || event.code === 'Escape';
    if (control === undefined && !pause) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (pause) {
      this.pauseCommand.execute();
      this.focusScreen();
      return;
    }
    if (control === undefined) return;
    if (this._reroutedKeys.has(event.code)) return;
    this._reroutedKeys.add(event.code);
    this.inputCommand.execute({ control, active: true });
    this.enableAudio();
    this.focusScreen();
  }

  private onKeyUp(event: KeyboardEvent): void {
    if (!this._reroutedKeys.delete(event.code)) return;
    const control = INPUTS[event.code];
    if (control === undefined) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    this.inputCommand.execute({ control, active: false });
  }

  private shouldReroute(event: Event): boolean {
    const elements = event
      .composedPath()
      .filter((target): target is Element => target instanceof Element);
    if (elements.some((target) => target.matches(EDITABLE_OR_DIALOG_TARGETS))) return false;
    return elements.some((target) => target.matches(HEADER_CONTROL_TARGETS));
  }

  private projectSnapshot(): void {
    const snapshot = this._game.snapshot;
    this.state.set(snapshot);
    if (snapshot.resultId === this._recordedResultId) return;
    this._recordedResultId = snapshot.resultId;
    const event = snapshot.latestResults[0]?.event;
    if (!event) return;
    const state = snapshot.eventState;
    const timer = state?.timer ?? 0;
    const elapsedSeconds = Math.max(0, EVENT_SECONDS[event] - timer);
    for (const result of snapshot.latestResults)
      this._leaderboard.add({
        id: crypto.randomUUID(),
        game: 'california-games',
        completedAt: new Date().toISOString(),
        event: result.event,
        score: result.score,
        player: result.player,
        players: snapshot.players,
        elapsedSeconds,
      });
  }

  // #endregion
}
