// #region Imports

import {
  afterNextRender,
  computed,
  DestroyRef,
  effect,
  inject,
  Injectable,
  signal,
} from '@angular/core';
import { form } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { Cancel, type IDialogRef } from '@pixel-brewery/mosaik-elements-angular';
import { command, type Command, ViewPresenter } from '@pixel-brewery/presenter-angular';
import { take } from 'rxjs';
import { ArcadeGodModeStore } from '../../../god-mode/ArcadeGodModeStore';
import { ArcadeLeaderboardStore } from '../../../leaderboard/ArcadeLeaderboardStore';
import type { IArcadeCanvasBinding } from '../../shared/browser/IArcadeCanvasBinding';
import { BreakoutAudio } from '../audio/BreakoutAudio';
import { BreakoutGame } from '../model/BreakoutGame';
import type { BreakoutInput } from '../model/BreakoutInput';
import { BreakoutVariations } from '../model/BreakoutVariations';
import type { IBreakoutOptions } from '../model/IBreakoutOptions';
import type { IBreakoutSnapshot } from '../model/IBreakoutSnapshot';
import { BreakoutRenderer } from '../rendering/BreakoutRenderer';
import { BreakoutMenuDialog } from '../services/BreakoutMenuDialog';
import type { BreakoutMenuDialogResult } from '../views/BreakoutMenuDialogResult';
import type { BreakoutScreen } from '../views/BreakoutScreen';
import type { IBreakoutMenuDialogData } from '../views/IBreakoutMenuDialogData';
import type { IBreakoutSetup } from '../views/IBreakoutSetup';

// #endregion

const INPUTS: Readonly<Record<string, BreakoutInput>> = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  KeyJ: 'secondLeft',
  KeyL: 'secondRight',
  Space: 'fire',
  KeyK: 'secondFire',
};

/**
 * Owns the Breakout cartridge: the setup menu dialog, the running match, sound, the leaderboard
 * record and the canvas binding the View's playfield directive drives.
 *
 * @public
 */
@Injectable()
export class BreakoutViewPresenter extends ViewPresenter {
  // #region Fields

  private readonly _game = new BreakoutGame();
  private readonly _renderer = new BreakoutRenderer();
  private readonly _audio = new BreakoutAudio();
  private readonly _leaderboard = inject(ArcadeLeaderboardStore);
  private readonly _menuDialog = inject(BreakoutMenuDialog);
  private readonly _keyboardInputs = new Set<BreakoutInput>();
  private readonly _setup = signal<IBreakoutSetup>({
    variation: '1',
    players: '1',
    difficultyA: 'A',
    difficultyB: 'A',
  });
  private _snapshot = this._game.snapshot;
  private _matchRecorded = false;
  private _pointerInput: BreakoutInput | undefined;
  private _activeMenuDialog:
    IDialogRef<IBreakoutMenuDialogData, BreakoutMenuDialogResult> | undefined;
  private readonly _focusRequest = signal(0);
  private _destroyed = false;

  /** The cartridge choices for the next match. @public @readonly */
  public readonly setupForm = form(this._setup);

  /** All twelve Game Select variations. @public @readonly */
  public readonly variations = BreakoutVariations;

  /** The selected variation for the next match. @public @readonly */
  public readonly selectedVariation = computed(
    () =>
      BreakoutVariations.find((variation) => variation.id === Number(this._setup().variation)) ??
      BreakoutVariations[0],
  );

  /** The number of human players selected for the next match. @public @readonly */
  public readonly selectedPlayers = computed(() => Number(this._setup().players));

  /** The visible screen: the menu or the running match. @public @readonly */
  public readonly screen = signal<BreakoutScreen>('intro');

  /** The running match's status. @public @readonly */
  public readonly status = signal(this._snapshot.status);

  /** Every team's statistics. @public @readonly */
  public readonly teams = signal(this._snapshot.teams);

  /** The index of the team taking its turn. @public @readonly */
  public readonly currentTeamIndex = signal(this._snapshot.currentTeamIndex);

  /** The statistics of the team taking its turn. @public @readonly */
  public readonly currentTeam = computed(() => this.teams()[this.currentTeamIndex()]);

  /** The winning team, once determined. @public @readonly */
  public readonly winner = signal(this._snapshot.winner);

  /** The cartridge options of the running match. @public @readonly */
  public readonly matchOptions = signal(this._snapshot.options);

  /** Whether a match has been started in this visit. @public @readonly */
  public readonly hasMatch = signal(false);

  /** Whether the menu offers to continue the running match. @public @readonly */
  public readonly canContinue = computed(() => this.hasMatch() && this.status() !== 'gameOver');

  /** Whether the running match scores elapsed time. @public @readonly */
  public readonly timedMatch = computed(
    () => this.matchOptions().variation >= 5 && this.matchOptions().variation <= 8,
  );

  /** Whether the team taking its turn shares two half-field paddles. @public @readonly */
  public readonly pairedTurn = computed(
    () => (this.teams()[this.currentTeamIndex()]?.players.length ?? 1) === 2,
  );

  /** Whether sound is muted. @public @readonly */
  public readonly soundMuted = signal(false);

  /** Whether the playfield canvas could be created. @public @readonly */
  public readonly screenAvailable = signal(true);

  /** Whether the playfield must let go of every held key: on the menu and while paused. @public @readonly */
  public readonly inputsReleased = computed(
    () => this.screen() !== 'game' || this.status() === 'paused',
  );

  /** Callbacks the playfield directive hands to the shared canvas controller. @public @readonly */
  public readonly canvas: IArcadeCanvasBinding<BreakoutInput>;

  /** Returns to the Arcade catalog. @public @readonly */
  public readonly backArcadeCommand: Command<void>;

  /** Starts a match with the menu selections. @public @readonly */
  public readonly newGameCommand = command<void>(() => this.startMatch(this.selectedOptions()));

  /** Starts a new match with the running match's options. @public @readonly */
  public readonly rematchCommand = command<void>(() => this.startMatch(this.matchOptions()));

  /** Pauses the match and opens the menu dialog. @public @readonly */
  public readonly menuCommand = command<void>(() => this.openMenu());

  /** Returns to the running match. @public @readonly */
  public readonly resumeCommand = command<void>(() => {
    if (this._game.snapshot.status === 'paused') this._game.togglePause();
    this.screen.set('game');
    this.projectSnapshot();
  }, this.canContinue);

  /** Advances the running match while the playfield is open. @public @readonly */
  public readonly advanceFrameCommand = command<number>((elapsed) => {
    if (this.screen() !== 'game') return;
    this._game.step(elapsed);
    this.projectSnapshot();
  });

  /** Presses or releases one paddle or button input of the team taking its turn. @public @readonly */
  public readonly inputCommand = command<{ input: BreakoutInput; active: boolean }>((value) => {
    if (this.screen() !== 'game') return;
    this._game.setInput(value.input, value.active);
    this.projectSnapshot();
  });

  /** Moves the paddle under the pointer within its field. @public @readonly */
  public readonly pointerCommand = command<number>((x) => {
    if (this.screen() !== 'game') return;
    this._game.movePointer(x);
    this.projectSnapshot();
  });

  /** Pauses the match. @public @readonly */
  public readonly pauseCommand = command<void>(() => {
    this._game.pause();
    this.projectSnapshot();
  });

  /** Releases every held input. @public @readonly */
  public readonly releaseInputsCommand = command<void>(() => this._game.releaseInputs());

  /** Pauses or resumes the running match. @public @readonly */
  public readonly togglePauseCommand = command<void>(
    () => {
      this._game.togglePause();
      this.projectSnapshot();
    },
    computed(() => this.screen() === 'game' && this.status() !== 'gameOver'),
  );

  /** Mutes or unmutes sound and resumes audio for a running match. @public @readonly */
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

  /** Connects navigation, God mode, sound, the menu dialog and the canvas callbacks. @public */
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
        const snapshot = this.snapshot;
        this._renderer.draw(context, snapshot, canvas, this.screen() === 'game' ? 'game' : 'intro');
        if (this.screen() === 'game') this._audio.update(snapshot);
        canvas.dataset['ballX'] = String(snapshot.ball.x);
        canvas.dataset['ballY'] = String(snapshot.ball.y);
        canvas.dataset['paddleX'] = String(snapshot.paddles[0]?.x ?? 0);
        canvas.dataset['paddles'] = JSON.stringify(snapshot.paddles);
        canvas.dataset['team'] = String(snapshot.currentTeamIndex);
        canvas.dataset['attachedPaddle'] = String(snapshot.ball.attachedPaddle);
      },
      onInput: (input, active) => {
        if (active) this._keyboardInputs.add(input);
        else this._keyboardInputs.delete(input);
        this.emitInput(input);
      },
      onReleaseInputs: () => {
        this._keyboardInputs.clear();
        this._pointerInput = undefined;
        this.releaseInputsCommand.execute();
      },
      onPause: () => this.pauseCommand.execute(),
      onTogglePause: () => this.togglePauseCommand.execute(),
      onAudioResume: () => this.enableAudio(),
      onAudioSuspend: () => this._audio.suspend(),
      onUnavailable: () => this.screenUnavailableCommand.execute(),
      onPointerMove: (x) => this.pointerCommand.execute(x),
      onPointerDown: (x) => {
        this.pointerCommand.execute(x);
        const previousInput = this._pointerInput;
        this._pointerInput = x >= 0.5 && this.snapshot.paddles.length === 2 ? 'secondFire' : 'fire';
        if (previousInput && previousInput !== this._pointerInput) this.emitInput(previousInput);
        this.emitInput(this._pointerInput);
      },
      onPointerUp: () => {
        const input = this._pointerInput;
        this._pointerInput = undefined;
        if (input) this.emitInput(input);
      },
    };
    effect(() => this._game.setGodMode(godMode.enabled()));
    effect(() => this._audio.setMuted(this.soundMuted()));
    effect(() => {
      if (this.inputsReleased()) {
        this.releaseInputsCommand.execute();
        this._audio.suspend();
      }
    });
    afterNextRender(() => this.showMenuDialog());
    inject(DestroyRef).onDestroy(() => {
      this._destroyed = true;
      const dialog = this._activeMenuDialog;
      this._activeMenuDialog = undefined;
      dialog?.close(Cancel.none());
      this._game.releaseInputs();
      this._audio.dispose();
    });
  }

  // #endregion

  // #region Properties

  /** The running match's latest snapshot. @public */
  public get snapshot(): IBreakoutSnapshot {
    return this._snapshot;
  }

  // #endregion

  // #region Methods

  private focusScreen(): void {
    this._focusRequest.update((request) => request + 1);
  }

  private enableAudio(): void {
    if (this.screen() === 'game' && this.status() !== 'paused') void this._audio.resume();
  }

  private emitInput(input: BreakoutInput): void {
    this.inputCommand.execute({
      input,
      active: this._keyboardInputs.has(input) || this._pointerInput === input,
    });
  }

  private selectedOptions(): IBreakoutOptions {
    const setup = this._setup();
    const players = Number(setup.players);
    return {
      variation: this.selectedVariation().id,
      players: players === 2 || players === 3 || players === 4 ? players : 1,
      difficultyA: setup.difficultyA === 'B' ? 'B' : 'A',
      difficultyB: setup.difficultyB === 'B' ? 'B' : 'A',
    };
  }

  private startMatch(options: IBreakoutOptions): void {
    this._game.newGame(options);
    this._matchRecorded = false;
    this.hasMatch.set(true);
    this.screen.set('game');
    this.projectSnapshot();
  }

  private openMenu(): void {
    this._game.pause();
    this.screen.set('intro');
    this.projectSnapshot();
    this.showMenuDialog();
  }

  private projectSnapshot(): void {
    this._snapshot = this._game.snapshot;
    this.status.set(this._snapshot.status);
    this.teams.set(this._snapshot.teams);
    this.currentTeamIndex.set(this._snapshot.currentTeamIndex);
    this.winner.set(this._snapshot.winner);
    this.matchOptions.set(this._snapshot.options);
    if (this.hasMatch() && !this._matchRecorded && this._snapshot.status === 'gameOver') {
      this._matchRecorded = true;
      this._leaderboard.add({
        id: crypto.randomUUID(),
        game: 'breakout',
        completedAt: new Date().toISOString(),
        variation: this._snapshot.options.variation,
        winner: this._snapshot.winner,
        teams: this._snapshot.teams.map((team) => ({
          index: team.index,
          players: team.players,
          score: team.score,
          ballsRemaining: team.ballsRemaining,
          wallsCleared: team.wallsCleared,
          elapsedSeconds: team.elapsedSeconds,
        })),
      });
    }
  }

  private showMenuDialog(): void {
    if (this._activeMenuDialog || this._destroyed) return;
    const dialog = this._menuDialog.open(
      { canContinue: this.canContinue(), setup: { ...this._setup() } },
      (decision) => this.applyMenuDecision(decision),
    );
    this._activeMenuDialog = dialog;
    dialog.closed.pipe(take(1)).subscribe(() => {
      if (this._activeMenuDialog === dialog) this._activeMenuDialog = undefined;
    });
  }

  private applyMenuDecision(decision: BreakoutMenuDialogResult | undefined): void {
    if (this._destroyed) return;
    if (!decision) {
      if (this.canContinue()) {
        this.resumeCommand.execute();
        this.focusScreen();
      } else {
        this.backArcadeCommand.execute();
      }
      return;
    }
    if (decision.action === 'allGames') {
      this.backArcadeCommand.execute();
      return;
    }
    if (decision.action === 'continue') {
      this.resumeCommand.execute();
      this.focusScreen();
      return;
    }
    this._setup.set({ ...decision.setup });
    this.newGameCommand.execute();
    this.focusScreen();
  }

  // #endregion
}
