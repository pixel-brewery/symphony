// #region Imports

import { computed, DestroyRef, effect, inject, Injectable, signal } from '@angular/core';
import { form } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { command, type Command, ViewPresenter } from '@pixel-brewery/presenter-angular';
import { ArcadeGodModeStore } from '../../../god-mode/ArcadeGodModeStore';
import { ArcadeLeaderboardStore } from '../../../leaderboard/ArcadeLeaderboardStore';
import type { IArcadeCanvasBinding } from '../../shared/browser/IArcadeCanvasBinding';
import { RealsportsBoxingAudio } from '../audio/RealsportsBoxingAudio';
import type { BoxingContenderId } from '../model/BoxingContenderId';
import { BoxingContenders } from '../model/BoxingContenders';
import type { BoxingControl } from '../model/BoxingControl';
import type { IBoxingSnapshot } from '../model/IBoxingSnapshot';
import { RealsportsBoxingGame } from '../model/RealsportsBoxingGame';
import { RealsportsBoxingRenderer } from '../rendering/RealsportsBoxingRenderer';
import type { BoxingScreen } from '../views/BoxingScreen';

// #endregion

interface IBoxingSetup {
  players: 1 | 2;
  difficulty: 'A' | 'B';
  firstContender: BoxingContenderId;
  secondContender: BoxingContenderId;
}

type BoxingKeyboardInput = `${0 | 1}:${BoxingControl}`;

const INPUTS: Readonly<Record<string, BoxingKeyboardInput>> = {
  ArrowLeft: '0:left',
  ArrowRight: '0:right',
  ArrowUp: '0:up',
  ArrowDown: '0:down',
  Space: '0:fire',
  KeyA: '1:left',
  KeyD: '1:right',
  KeyW: '1:up',
  KeyS: '1:down',
  KeyF: '1:fire',
};

/**
 * Owns the RealSports Boxing match: contender selection, menus, the running and attract fights,
 * sound, the leaderboard record and the canvas binding the View's ring directive drives.
 *
 * @public
 */
@Injectable()
export class RealsportsBoxingViewPresenter extends ViewPresenter {
  // #region Fields

  private readonly _game = new RealsportsBoxingGame();
  private readonly _godMode = inject(ArcadeGodModeStore);
  private readonly _leaderboard = inject(ArcadeLeaderboardStore);
  private readonly _renderer = new RealsportsBoxingRenderer();
  private readonly _audio = new RealsportsBoxingAudio();
  private _snapshot: IBoxingSnapshot = this._game.snapshot;
  private _matchRecorded = false;
  private readonly _setup = signal<IBoxingSetup>({
    players: 1,
    difficulty: 'B',
    firstContender: 'iron-fists',
    secondContender: 'jabbin-jack',
  });
  private readonly _canStart = computed(
    () => this._setup().firstContender !== this._setup().secondContender,
  );

  /** The original four contenders and their documented weaknesses. @public @readonly */
  public readonly contenders = BoxingContenders;

  /** The next match's setup form; changes do not alter a paused match. @public @readonly */
  public readonly setup = form(this._setup);

  /** The visible screen: title, instructions or the ring. @public @readonly */
  public readonly screen = signal<BoxingScreen>('intro');

  /** The current phase, including the opening bell, rest and knockdown count. @public @readonly */
  public readonly status = signal(this._snapshot.status);

  /** The options of the running or completed match. @public @readonly */
  public readonly matchOptions = signal(this._snapshot.options);

  /** The round being played. @public @readonly */
  public readonly round = signal(this._snapshot.round);

  /** Whole seconds on the current round clock. @public @readonly */
  public readonly secondsRemaining = signal(Math.ceil(this._snapshot.secondsRemaining));

  /** The referee's current knockdown count. @public @readonly */
  public readonly count = signal(this._snapshot.count);

  /** The player being counted out, if any. @public @readonly */
  public readonly downedPlayer = signal(this._snapshot.downedPlayer);

  /** The match result, kept while its celebration and the attract fight run. @public @readonly */
  public readonly result = signal(this._snapshot.result);

  /** Whether a match has been started in this visit. @public @readonly */
  public readonly hasMatch = signal(false);

  /** Whether the title screen offers to continue the running match. @public @readonly */
  public readonly canContinue = computed(() => this.hasMatch() && this.result() === null);

  /** Whether the ring canvas could be created. @public @readonly */
  public readonly screenAvailable = signal(true);

  /** Whether sound is muted. @public @readonly */
  public readonly soundMuted = signal(false);

  /** Whether the ring must let go of every held key: on menus and while paused. @public @readonly */
  public readonly inputsReleased = computed(
    () => this.screen() !== 'game' || this.status() === 'paused',
  );

  /** Callbacks the ring directive hands to the shared canvas controller. @public @readonly */
  public readonly canvas: IArcadeCanvasBinding<BoxingKeyboardInput>;

  /** Returns to the Arcade catalog. @public @readonly */
  public readonly backArcadeCommand: Command<void>;

  /** Starts a match with the selected setup; needs two different contenders. @public @readonly */
  public readonly startCommand = command<void>(() => {
    const selection = this._setup();
    this._game.startMatch({
      players: selection.players,
      difficulty: selection.difficulty,
      contenders: [selection.firstContender, selection.secondContender],
    });
    this._matchRecorded = false;
    this.hasMatch.set(true);
    this.screen.set('game');
    this.projectSnapshot();
  }, this._canStart);

  /** Replays the same matchup, ignoring pending menu selections. @public @readonly */
  public readonly rematchCommand = command<void>(() => {
    this._game.startMatch(this._snapshot.options);
    this._matchRecorded = false;
    this.hasMatch.set(true);
    this.screen.set('game');
    this.projectSnapshot();
  });

  /** Opens the title screen, keeping an unfinished match paused. @public @readonly */
  public readonly menuCommand = command<void>(() => this.openMenu('intro'));

  /** Opens the control combinations and match rules. @public @readonly */
  public readonly instructionsCommand = command<void>(() => this.openMenu('instructions'));

  /** Returns to the paused round or knockdown phase. @public @readonly */
  public readonly resumeCommand = command<void>(() => {
    if (this._snapshot.status === 'paused') this._game.togglePause();
    this.screen.set('game');
    this.projectSnapshot();
  }, this.canContinue);

  /** Advances the visible match or the title's silent demonstration. @public @readonly */
  public readonly advanceFrameCommand = command<number>((elapsed) => {
    if (this.screen() === 'game' || (this.screen() === 'intro' && !this.canContinue())) {
      this._game.step(elapsed);
      this.projectSnapshot();
    }
  });

  /** Presses or releases one player's joystick control during a match. @public @readonly */
  public readonly inputCommand = command<{
    player: 0 | 1;
    control: BoxingControl;
    active: boolean;
  }>((value) => {
    if (this.screen() !== 'game' || this.result() !== null) return;
    if (value.player === 1 && this._snapshot.options.players === 1) return;
    this._game.setInput(value.player, value.control, value.active);
    this.projectSnapshot();
  });

  /** Pauses the match. @public @readonly */
  public readonly pauseCommand = command<void>(() => {
    this._game.pause();
    this.projectSnapshot();
  });

  /** Releases both joysticks. @public @readonly */
  public readonly releaseInputsCommand = command<void>(() => this._game.releaseInputs());

  /** Pauses or resumes the running match, keeping its phase. @public @readonly */
  public readonly togglePauseCommand = command<void>(
    () => {
      this._game.togglePause();
      this.projectSnapshot();
    },
    computed(() => this.screen() === 'game' && this.canContinue()),
  );

  /** Mutes or unmutes sound and resumes audio for a running match. @public @readonly */
  public readonly toggleSoundCommand = command<void>(() => {
    this.soundMuted.update((muted) => !muted);
    this.enableAudio();
  });

  /** Reports that the ring canvas is unavailable. @public @readonly */
  public readonly screenUnavailableCommand = command<void>(() => this.screenAvailable.set(false));

  // #endregion

  // #region Ctor

  /** Connects navigation, god mode, sound and the canvas callbacks to the match. @public */
  public constructor(router: Router) {
    super();
    this.backArcadeCommand = command<void>(() => {
      this._game.pause();
      void router.navigate(['/main/arcade']);
    });
    this.canvas = {
      inputs: INPUTS,
      isActive: () => this.screen() === 'game' && this.result() === null,
      onAdvance: (elapsed) => this.advanceFrameCommand.execute(elapsed),
      onDraw: (context, canvas) => {
        const snapshot = this.snapshot;
        this._renderer.draw(context, snapshot, canvas);
        this._audio.update(
          snapshot,
          this.screen() === 'game' && snapshot.status !== 'paused' && snapshot.status !== 'demo',
        );
        for (const [index, fighter] of snapshot.fighters.entries()) {
          const player = index + 1;
          canvas.dataset[`player${player}X`] = String(fighter.x);
          canvas.dataset[`player${player}Y`] = String(fighter.y);
          canvas.dataset[`player${player}Pose`] = fighter.pose;
          canvas.dataset[`player${player}Score`] = String(fighter.score);
          canvas.dataset[`player${player}Strength`] = String(fighter.strength);
        }
        canvas.dataset['frame'] = String(snapshot.frame);
      },
      onInput: (input, active) =>
        this.inputCommand.execute({
          player: input.startsWith('0:') ? 0 : 1,
          control: input.slice(2) as BoxingControl,
          active,
        }),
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

  /** The latest simulation frame, consumed by drawing and audio. @public */
  public get snapshot(): IBoxingSnapshot {
    return this._snapshot;
  }

  // #endregion

  // #region Methods

  private enableAudio(): void {
    if (this.screen() === 'game' && this.status() !== 'paused' && this.status() !== 'demo')
      void this._audio.resume();
  }

  private openMenu(screen: BoxingScreen): void {
    this._game.pause();
    if (screen === 'intro' && !this.canContinue()) this._game.startDemo();
    this.screen.set(screen);
    this.projectSnapshot();
  }

  private projectSnapshot(): void {
    this._snapshot = this._game.snapshot;
    this.status.set(this._snapshot.status);
    this.matchOptions.set(this._snapshot.options);
    this.round.set(this._snapshot.round);
    this.secondsRemaining.set(Math.ceil(this._snapshot.secondsRemaining));
    this.count.set(this._snapshot.count);
    this.downedPlayer.set(this._snapshot.downedPlayer);
    this.result.set(this._snapshot.result);
    if (this.hasMatch() && !this._matchRecorded && this._snapshot.result) {
      this._matchRecorded = true;
      this._leaderboard.add({
        id: crypto.randomUUID(),
        game: 'realsports-boxing',
        completedAt: new Date().toISOString(),
        players: this._snapshot.options.players,
        difficulty: this._snapshot.options.difficulty,
        contenders: this._snapshot.options.contenders,
        winner: this._snapshot.result.winner,
        reason: this._snapshot.result.reason,
        scores: this._snapshot.result.scores,
        round: this._snapshot.result.round,
      });
    }
  }

  // #endregion
}
