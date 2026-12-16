// #region Imports

import { computed, DestroyRef, effect, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { command, type Command, ViewPresenter } from '@pixel-brewery/presenter-angular';
import { ArcadeGodModeStore } from '../../../god-mode/ArcadeGodModeStore';
import { ArcadeLeaderboardStore } from '../../../leaderboard/ArcadeLeaderboardStore';
import type { IArcadeCanvasBinding } from '../../shared/browser/IArcadeCanvasBinding';
import { PitfallAudio } from '../audio/PitfallAudio';
import type { IPitfallSnapshot } from '../model/IPitfallSnapshot';
import { PitfallGame } from '../model/PitfallGame';
import type { PitfallInput } from '../model/PitfallInput';
import type { PitfallStatus } from '../model/PitfallStatus';
import { PitfallRenderer } from '../rendering/PitfallRenderer';
import type { PitfallScreen } from '../views/PitfallScreen';

// #endregion

const INPUTS: Readonly<Record<string, PitfallInput>> = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  Space: 'jump',
};

/**
 * Owns the Pitfall! expedition: menus, the running game, sound, the leaderboard record and the
 * canvas binding the View's playfield directive drives.
 *
 * @public
 */
@Injectable()
export class PitfallViewPresenter extends ViewPresenter {
  // #region Fields

  private readonly _game = new PitfallGame();
  private readonly _renderer = new PitfallRenderer();
  private readonly _audio = new PitfallAudio();
  private readonly _leaderboard = inject(ArcadeLeaderboardStore);
  private _snapshot: IPitfallSnapshot = this._game.snapshot;
  private _runRecorded = false;

  /** The visible screen: title, instructions or the running expedition. @public @readonly */
  public readonly screen = signal<PitfallScreen>('intro');

  /** The running expedition's status. @public @readonly */
  public readonly status = signal<PitfallStatus>(this._snapshot.status);

  /** The points earned in this expedition. @public @readonly */
  public readonly score = signal(this._snapshot.score);

  /** The remaining attempts. @public @readonly */
  public readonly lives = signal(this._snapshot.lives);

  /** The unique treasures recovered. @public @readonly */
  public readonly treasures = signal(this._snapshot.treasuresCollected);

  /** The current jungle scene. @public @readonly */
  public readonly room = signal(this._snapshot.room.index);

  /** The whole seconds remaining. @public @readonly */
  public readonly secondsRemaining = signal(Math.ceil(this._snapshot.timeRemaining));

  /** Why the expedition ended, once it has. @public @readonly */
  public readonly terminalReason = signal<IPitfallSnapshot['terminalReason']>(null);

  /** Whether an expedition has been started in this visit. @public @readonly */
  public readonly hasExpedition = signal(false);

  /** Whether the title screen offers to continue the running expedition. @public @readonly */
  public readonly canContinue = computed(
    () => this.hasExpedition() && !['gameOver', 'won'].includes(this.status()),
  );

  /** Whether the playfield canvas could be created. @public @readonly */
  public readonly screenAvailable = signal(true);

  /** Whether sound is muted. @public @readonly */
  public readonly soundMuted = signal(false);

  /** Whether the playfield must let go of every held key: on menus and while paused. @public @readonly */
  public readonly inputsReleased = computed(
    () => this.screen() !== 'game' || this.status() === 'paused',
  );

  /** Callbacks the playfield directive hands to the shared canvas controller. @public @readonly */
  public readonly canvas: IArcadeCanvasBinding<PitfallInput>;

  /** Returns to the Arcade catalog. @public @readonly */
  public readonly backArcadeCommand: Command<void>;

  /** Starts a fresh expedition that waits for directional input. @public @readonly */
  public readonly newGameCommand = command<void>(() => {
    this._game.startNewGame();
    this._runRecorded = false;
    this.hasExpedition.set(true);
    this.screen.set('game');
    this.projectSnapshot();
  });

  /** Pauses the expedition and opens the title screen. @public @readonly */
  public readonly menuCommand = command<void>(() => this.openMenu('intro'));

  /** Pauses the expedition and opens the instructions. @public @readonly */
  public readonly instructionsCommand = command<void>(() => this.openMenu('instructions'));

  /** Returns to the preserved expedition. @public @readonly */
  public readonly resumeCommand = command<void>(() => {
    if (this._game.snapshot.status === 'paused') this._game.togglePause();
    this.screen.set('game');
    this.projectSnapshot();
  }, this.canContinue);

  /** Advances the running expedition while the playfield is open. @public @readonly */
  public readonly advanceFrameCommand = command<number>((elapsed) => {
    if (this.screen() !== 'game') return;
    this._game.step(elapsed);
    this.projectSnapshot();
  });

  /** Presses or releases one game control. @public @readonly */
  public readonly inputCommand = command<{ input: PitfallInput; active: boolean }>((value) => {
    if (this.screen() !== 'game') return;
    this._game.setInput(value.input, value.active);
    this.projectSnapshot();
  });

  /** Pauses the expedition. @public @readonly */
  public readonly pauseCommand = command<void>(() => {
    this._game.pause();
    this.projectSnapshot();
  });

  /** Releases every held game control. @public @readonly */
  public readonly releaseInputsCommand = command<void>(() => this._game.releaseInputs());

  /** Pauses or resumes the running expedition. @public @readonly */
  public readonly togglePauseCommand = command<void>(
    () => {
      this._game.togglePause();
      this.projectSnapshot();
    },
    computed(() => this.screen() === 'game' && !['gameOver', 'won'].includes(this.status())),
  );

  /** Mutes or unmutes sound and resumes audio for a running expedition. @public @readonly */
  public readonly toggleSoundCommand = command<void>(() => {
    this.soundMuted.update((muted) => !muted);
    this.enableAudio();
  });

  /** Reports that the playfield canvas is unavailable. @public @readonly */
  public readonly screenUnavailableCommand = command<void>(() => this.screenAvailable.set(false));

  // #endregion

  // #region Ctor

  /** Connects navigation, God mode, sound and the canvas callbacks to the expedition. @public */
  public constructor(router: Router) {
    super();
    const godMode = inject(ArcadeGodModeStore);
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
        canvas.dataset['playerX'] = String(this.snapshot.player.x);
        canvas.dataset['playerY'] = String(this.snapshot.player.y);
        canvas.dataset['pose'] = this.snapshot.player.pose;
      },
      onInput: (input, active) => this.inputCommand.execute({ input, active }),
      onReleaseInputs: () => this.releaseInputsCommand.execute(),
      onPause: () => this.pauseCommand.execute(),
      onTogglePause: () => this.togglePauseCommand.execute(),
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
      this._game.releaseInputs();
      this._audio.dispose();
    });
  }

  // #endregion

  // #region Properties

  /** The latest immutable expedition frame. @public */
  public get snapshot(): IPitfallSnapshot {
    return this._snapshot;
  }

  // #endregion

  // #region Methods

  private enableAudio(): void {
    if (this.screen() === 'game' && this.status() !== 'paused') void this._audio.resume();
  }

  private openMenu(screen: PitfallScreen): void {
    this._game.pause();
    this.screen.set(screen);
    this.projectSnapshot();
  }

  private projectSnapshot(): void {
    const snapshot = this._game.snapshot;
    this._snapshot = snapshot;
    this.status.set(snapshot.status);
    this.score.set(snapshot.score);
    this.lives.set(snapshot.lives);
    this.treasures.set(snapshot.treasuresCollected);
    this.room.set(snapshot.room.index);
    this.secondsRemaining.set(Math.ceil(snapshot.timeRemaining));
    this.terminalReason.set(snapshot.terminalReason);
    if (!this._runRecorded && (snapshot.status === 'gameOver' || snapshot.status === 'won')) {
      this._runRecorded = true;
      this._leaderboard.add({
        id: crypto.randomUUID(),
        game: 'pitfall',
        score: snapshot.score,
        treasures: snapshot.treasuresCollected,
        elapsedSeconds: Math.min(1200, snapshot.elapsed),
        completedAt: new Date().toISOString(),
        outcome: snapshot.status === 'won' ? 'completed' : 'lost',
      });
    }
  }

  // #endregion
}
