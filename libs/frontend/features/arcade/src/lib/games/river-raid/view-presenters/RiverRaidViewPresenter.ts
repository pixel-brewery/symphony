// #region Imports

import { computed, DestroyRef, effect, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { command, type Command, ViewPresenter } from '@pixel-brewery/presenter-angular';
import { ArcadeGodModeStore } from '../../../god-mode/ArcadeGodModeStore';
import { ArcadeLeaderboardStore } from '../../../leaderboard/ArcadeLeaderboardStore';
import type { IArcadeCanvasBinding } from '../../shared/browser/IArcadeCanvasBinding';
import { RiverRaidAudio } from '../audio/RiverRaidAudio';
import type { IRiverRaidSnapshot } from '../model/IRiverRaidSnapshot';
import { RiverRaidGame } from '../model/RiverRaidGame';
import type { RiverRaidInput } from '../model/RiverRaidInput';
import { RiverRaidRenderer } from '../rendering/RiverRaidRenderer';
import type { RiverRaidScreen } from '../views/RiverRaidScreen';

// #endregion

const INPUTS: Readonly<Record<string, RiverRaidInput>> = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  Space: 'fire',
};

/**
 * Owns the River Raid flight: console switches, menus, the running game, sound, the per-pilot
 * leaderboard records and the canvas binding the View's playfield directive drives.
 *
 * @public
 */
@Injectable()
export class RiverRaidViewPresenter extends ViewPresenter {
  // #region Fields

  private readonly _game = new RiverRaidGame();
  private readonly _godMode = inject(ArcadeGodModeStore);
  private readonly _leaderboard = inject(ArcadeLeaderboardStore);
  private readonly _renderer = new RiverRaidRenderer();
  private readonly _audio = new RiverRaidAudio();
  private readonly _recordedPlayers = new Set<number>();
  private _snapshot: IRiverRaidSnapshot = this._game.snapshot;

  /** The visible screen: title, instructions or the running flight. @public @readonly */
  public readonly screen = signal<RiverRaidScreen>('intro');

  /** The running flight's status. @public @readonly */
  public readonly status = signal<IRiverRaidSnapshot['status']>(this._snapshot.status);

  /** The flying pilot's points. @public @readonly */
  public readonly score = signal(this._snapshot.score);

  /** The remaining fuel as a unit fraction. @public @readonly */
  public readonly fuel = signal(this._snapshot.fuel);

  /** The pilot currently flying. @public @readonly */
  public readonly player = signal(this._snapshot.player);

  /** The current bridge section. @public @readonly */
  public readonly level = signal(this._snapshot.level);

  /** The completed pilot attempts. @public @readonly */
  public readonly results = signal(this._snapshot.results);

  /** The console game-select setting, applied by New game. @public @readonly */
  public readonly playerCount = signal<1 | 2>(1);

  /** The two console difficulty switches, applied by New game. @public @readonly */
  public readonly difficulty = signal<readonly ['a' | 'b', 'a' | 'b']>(['b', 'b']);

  /** Whether a flight has been started in this visit. @public @readonly */
  public readonly hasFlight = signal(false);

  /** Whether the title screen offers to continue the running flight. @public @readonly */
  public readonly canContinue = computed(() => this.hasFlight() && this.status() !== 'ended');

  /** Whether the playfield canvas could be created. @public @readonly */
  public readonly screenAvailable = signal(true);

  /** Whether sound is muted. @public @readonly */
  public readonly soundMuted = signal(false);

  /** Whether the playfield must let go of every held key: on menus and while paused. @public @readonly */
  public readonly inputsReleased = computed(
    () => this.screen() !== 'game' || this.status() === 'paused',
  );

  /** Callbacks the playfield directive hands to the shared canvas controller. @public @readonly */
  public readonly canvas: IArcadeCanvasBinding<RiverRaidInput>;

  /** Selects a one- or two-player alternating game. @public @readonly */
  public readonly playersCommand = command<1 | 2>((count) => this.playerCount.set(count));

  /** Flips one pilot's console missile-guidance switch. @public @readonly */
  public readonly difficultyCommand = command<0 | 1>((player) => {
    const settings: ['a' | 'b', 'a' | 'b'] = [...this.difficulty()];
    settings[player] = settings[player] === 'a' ? 'b' : 'a';
    this.difficulty.set(settings);
  });

  /** Returns to the Arcade catalog. @public @readonly */
  public readonly backArcadeCommand: Command<void>;

  /** Starts a fresh flight with the console settings, awaiting directional input. @public @readonly */
  public readonly newGameCommand = command<void>(() => {
    this._audio.reset();
    this._game.startNewGame({ players: this.playerCount(), difficulty: this.difficulty() });
    this._recordedPlayers.clear();
    this.hasFlight.set(true);
    this.screen.set('game');
    this.projectSnapshot();
  });

  /** Pauses the flight and opens the title screen. @public @readonly */
  public readonly menuCommand = command<void>(() => this.openMenu('intro'));

  /** Pauses the flight and opens the instructions. @public @readonly */
  public readonly instructionsCommand = command<void>(() => this.openMenu('instructions'));

  /** Returns to the running flight. @public @readonly */
  public readonly resumeCommand = command<void>(() => {
    if (this._game.snapshot.status === 'paused') this._game.togglePause();
    this.screen.set('game');
    this.projectSnapshot();
  }, this.canContinue);

  /** Advances the flight while its playfield is open. @public @readonly */
  public readonly advanceFrameCommand = command<number>((elapsed) => {
    if (this.screen() !== 'game') return;
    this._game.step(elapsed);
    this.projectSnapshot();
  });

  /** Presses or releases one game control. @public @readonly */
  public readonly inputCommand = command<{ input: RiverRaidInput; active: boolean }>((value) => {
    if (this.screen() !== 'game') return;
    this._game.setInput(value.input, value.active);
    this.projectSnapshot();
  });

  /** Pauses the flight. @public @readonly */
  public readonly pauseCommand = command<void>(() => {
    this._game.pause();
    this.projectSnapshot();
  });

  /** Releases every held control. @public @readonly */
  public readonly releaseInputsCommand = command<void>(() => this._game.releaseInputs());

  /** Pauses or resumes the running flight. @public @readonly */
  public readonly togglePauseCommand = command<void>(
    () => {
      this._game.togglePause();
      this.projectSnapshot();
    },
    computed(() => this.screen() === 'game' && this.status() !== 'ended'),
  );

  /** Mutes or unmutes sound and resumes audio for a running flight. @public @readonly */
  public readonly toggleSoundCommand = command<void>(() => {
    this.soundMuted.update((muted) => !muted);
    this.enableAudio();
  });

  /** Reports that the playfield canvas is unavailable. @public @readonly */
  public readonly screenUnavailableCommand = command<void>(() => this.screenAvailable.set(false));

  // #endregion

  // #region Ctor

  /** Connects navigation, god mode, sound and the canvas callbacks to the flight. @public */
  public constructor(router: Router) {
    super();
    this.backArcadeCommand = command<void>(() => {
      this._game.pause();
      void router.navigate(['/main/arcade']);
    });
    this.canvas = {
      inputs: INPUTS,
      isActive: () => this.screen() === 'game',
      onAdvance: (elapsed) => this.advanceFrameCommand.execute(elapsed),
      onDraw: (context, canvas) => {
        this._renderer.draw(
          context,
          this.snapshot,
          canvas,
          this.screen() === 'game' ? 'game' : 'intro',
        );
        if (this.screen() === 'game') this._audio.update(this.snapshot);
        canvas.dataset['playerX'] = String(this.snapshot.x);
        canvas.dataset['distance'] = String(this.snapshot.bottom);
        canvas.dataset['missileX'] = String(this.snapshot.missile?.x ?? '');
        canvas.dataset['speed'] = String(this.snapshot.speed);
      },
      onInput: (input, active) => this.inputCommand.execute({ input, active }),
      onReleaseInputs: () => this.releaseInputsCommand.execute(),
      onPause: () => this.pauseCommand.execute(),
      onTogglePause: () => this.togglePauseCommand.execute(),
      onAudioResume: () => this.enableAudio(),
      onAudioSuspend: () => this._audio.suspend(),
      onUnavailable: () => this.screenUnavailableCommand.execute(),
    };
    effect(() => this._game.setGodMode(this._godMode.enabled()));
    effect(() => this._audio.setMuted(this.soundMuted()));
    effect(() => {
      if (this.inputsReleased()) this._audio.suspend();
    });
    inject(DestroyRef).onDestroy(() => {
      this.releaseInputsCommand.execute();
      this._audio.dispose();
    });
  }

  // #endregion

  // #region Properties

  /** The running flight's latest snapshot, consumed by rendering and audio. @public */
  public get snapshot(): IRiverRaidSnapshot {
    return this._snapshot;
  }

  // #endregion

  // #region Methods

  private enableAudio(): void {
    if (this.screen() === 'game' && this.status() !== 'paused') void this._audio.resume();
  }

  private openMenu(screen: RiverRaidScreen): void {
    this._game.pause();
    this.screen.set(screen);
    this.projectSnapshot();
  }

  private projectSnapshot(): void {
    const snapshot = this._game.snapshot;
    this._snapshot = snapshot;
    this.status.set(snapshot.status);
    this.score.set(snapshot.score);
    this.fuel.set(snapshot.fuel);
    this.player.set(snapshot.player);
    this.level.set(snapshot.level);
    this.results.set(snapshot.results);
    for (const result of snapshot.results) {
      if (this._recordedPlayers.has(result.player)) continue;
      this._recordedPlayers.add(result.player);
      this._leaderboard.add({
        id: crypto.randomUUID(),
        game: 'river-raid',
        ...result,
        completedAt: new Date().toISOString(),
      });
    }
  }

  // #endregion
}
