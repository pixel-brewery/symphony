// #region Imports

import { computed, DestroyRef, effect, inject, Injectable, signal } from '@angular/core';
import { form } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { command, type Command, ViewPresenter } from '@pixel-brewery/presenter-angular';
import { ArcadeLeaderboardStore } from '../../../leaderboard/ArcadeLeaderboardStore';
import type { IArcadeCanvasBinding } from '../../shared/browser/IArcadeCanvasBinding';
import { PongAudio } from '../audio/PongAudio';
import type { IPongSnapshot } from '../model/IPongSnapshot';
import { PongGame } from '../model/PongGame';
import type { PongInput } from '../model/PongInput';
import { PongRenderer } from '../rendering/PongRenderer';

// #endregion

const INPUTS: Readonly<Record<string, PongInput>> = {
  KeyW: 'leftUp',
  KeyS: 'leftDown',
  ArrowUp: 'rightUp',
  ArrowDown: 'rightDown',
};

/**
 * Owns the original two-player Pong match: menus, the running and attract games, sound, the
 * leaderboard record and the canvas binding the View's playfield directive drives.
 *
 * @public
 */
@Injectable()
export class PongViewPresenter extends ViewPresenter {
  // #region Fields

  private readonly _game = new PongGame();
  private readonly _attract = new PongGame();
  private readonly _renderer = new PongRenderer();
  private readonly _audio = new PongAudio();
  private readonly _leaderboard = inject(ArcadeLeaderboardStore);
  private readonly _setup = signal({ targetScore: '11' });
  private _snapshot = this._game.snapshot;
  private _matchRecorded = false;

  /** The title screen's target-score form. @public @readonly */
  public readonly setupForm = form(this._setup);

  /** The visible screen: title, instructions or the running match. @public @readonly */
  public readonly screen = signal<'intro' | 'instructions' | 'game'>('intro');

  /** The running match's status. @public @readonly */
  public readonly status = signal(this._snapshot.status);

  /** Both players' scores. @public @readonly */
  public readonly scores = signal(this._snapshot.scores);

  /** The points needed to win the running match. @public @readonly */
  public readonly targetScore = signal<11 | 15>(11);

  /** The winning player, once the match is over. @public @readonly */
  public readonly winner = signal<0 | 1 | null>(null);

  /** Whether a match has been started in this visit. @public @readonly */
  public readonly hasMatch = signal(false);

  /** Whether the title screen offers to continue the running match. @public @readonly */
  public readonly canContinue = computed(() => this.hasMatch() && this.status() !== 'gameOver');

  /** Whether sound is muted. @public @readonly */
  public readonly soundMuted = signal(false);

  /** Whether the playfield canvas could be created. @public @readonly */
  public readonly screenAvailable = signal(true);

  /** Whether the playfield must let go of every held key: on menus and while paused. @public @readonly */
  public readonly inputsReleased = computed(
    () => this.screen() !== 'game' || this.status() === 'paused',
  );

  /** Callbacks the playfield directive hands to the shared canvas controller. @public @readonly */
  public readonly canvas: IArcadeCanvasBinding<PongInput>;

  /** Returns to the Arcade catalog. @public @readonly */
  public readonly backArcadeCommand: Command<void>;

  /** Starts a match with the selected target score. @public @readonly */
  public readonly newGameCommand = command<void>(() =>
    this.startMatch(this._setup().targetScore === '15' ? 15 : 11),
  );

  /** Starts a new match with the running target score. @public @readonly */
  public readonly rematchCommand = command<void>(() => this.startMatch(this.targetScore()));

  /** Pauses the match and opens the title screen. @public @readonly */
  public readonly menuCommand = command<void>(() => {
    this._game.pause();
    this.screen.set('intro');
    this.projectSnapshot();
  });

  /** Opens the instructions. @public @readonly */
  public readonly instructionsCommand = command<void>(() => this.screen.set('instructions'));

  /** Returns to the running match. @public @readonly */
  public readonly resumeCommand = command<void>(() => {
    if (this._game.snapshot.status === 'paused') this._game.togglePause();
    this.screen.set('game');
    this.projectSnapshot();
  }, this.canContinue);

  /** Advances the running match or, behind the menus, the attract game. @public @readonly */
  public readonly advanceFrameCommand = command<number>((elapsed) => {
    if (this.screen() === 'game' || !this.hasMatch()) {
      this._game.step(elapsed);
      this.projectSnapshot();
    } else this._attract.step(elapsed);
  });

  /** Presses or releases one paddle key. @public @readonly */
  public readonly inputCommand = command<{ input: PongInput; active: boolean }>((value) => {
    if (this.screen() === 'game') this._game.setInput(value.input, value.active);
  });

  /** Moves the paddle on the pointer's half of the court. @public @readonly */
  public readonly pointerCommand = command<{ x: number; y: number }>((value) => {
    if (this.screen() === 'game') {
      this._game.movePointer(value.x, value.y);
      this.projectSnapshot();
    }
  });

  /** Pauses the match. @public @readonly */
  public readonly pauseCommand = command<void>(() => {
    this._game.pause();
    this.projectSnapshot();
  });

  /** Releases every held paddle key. @public @readonly */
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

  // #endregion

  // #region Ctor

  /** Connects navigation, sound and the canvas callbacks to the match. @public */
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
      onDraw: (context, target) => {
        const state =
          this.screen() === 'game' || !this.hasMatch() ? this._snapshot : this._attract.snapshot;
        this._renderer.draw(context, state, target);
        if (this.screen() === 'game') this._audio.update(this._snapshot);
        target.dataset['frame'] = String(state.frame);
        target.dataset['ballX'] = String(state.ball.x);
        target.dataset['ballY'] = String(state.ball.y);
        target.dataset['ballVx'] = String(state.ball.vx);
        target.dataset['ballVy'] = String(state.ball.vy);
        target.dataset['leftPaddle'] = String(state.paddles[0]);
        target.dataset['rightPaddle'] = String(state.paddles[1]);
      },
      onInput: (input, active) => this.inputCommand.execute({ input, active }),
      onReleaseInputs: () => this.releaseInputsCommand.execute(),
      onPause: () => this.pauseCommand.execute(),
      onTogglePause: () => this.togglePauseCommand.execute(),
      onAudioResume: () => this.enableAudio(),
      onAudioSuspend: () => this._audio.suspend(),
      onUnavailable: () => this.screenUnavailableCommand.execute(),
      onPointerMove: (x, y) => this.pointerCommand.execute({ x, y }),
      onPointerDown: (x, y) => this.pointerCommand.execute({ x, y }),
    };
    effect(() => this._audio.setMuted(this.soundMuted()));
    effect(() => {
      if (this.inputsReleased()) this._audio.suspend();
    });
    inject(DestroyRef).onDestroy(() => this._audio.dispose());
  }

  // #endregion

  // #region Properties

  /** The running match's latest snapshot. @public */
  public get snapshot(): IPongSnapshot {
    return this._snapshot;
  }

  // #endregion

  // #region Methods

  private enableAudio(): void {
    if (this.screen() === 'game' && this.status() !== 'paused') void this._audio.resume();
  }

  private startMatch(targetScore: 11 | 15): void {
    this._audio.reset();
    this._game.newGame(targetScore);
    this._matchRecorded = false;
    this.hasMatch.set(true);
    this.screen.set('game');
    this.projectSnapshot();
  }

  private projectSnapshot(): void {
    this._snapshot = this._game.snapshot;
    this.status.set(this._snapshot.status);
    this.scores.set(this._snapshot.scores);
    this.targetScore.set(this._snapshot.targetScore);
    this.winner.set(this._snapshot.winner);
    if (this.hasMatch() && !this._matchRecorded && this._snapshot.winner !== null) {
      this._matchRecorded = true;
      this._leaderboard.add({
        id: crypto.randomUUID(),
        game: 'pong',
        completedAt: new Date().toISOString(),
        scores: this._snapshot.scores,
        targetScore: this._snapshot.targetScore,
        winner: this._snapshot.winner,
        elapsedSeconds: this._snapshot.elapsedSeconds,
        opponent: 'human',
      });
    }
  }

  // #endregion
}
