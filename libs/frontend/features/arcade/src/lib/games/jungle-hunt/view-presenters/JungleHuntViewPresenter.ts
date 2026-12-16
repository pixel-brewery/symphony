// #region Imports

import { computed, DestroyRef, effect, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { command, type Command, ViewPresenter } from '@pixel-brewery/presenter-angular';
import { ArcadeGodModeStore } from '../../../god-mode/ArcadeGodModeStore';
import { ArcadeLeaderboardStore } from '../../../leaderboard/ArcadeLeaderboardStore';
import type { IArcadeCanvasBinding } from '../../shared/browser/IArcadeCanvasBinding';
import { JungleHuntAudio } from '../audio/JungleHuntAudio';
import type { IJungleHuntSnapshot } from '../model/IJungleHuntSnapshot';
import { JungleHuntGame } from '../model/JungleHuntGame';
import type { JungleHuntInput } from '../model/JungleHuntInput';
import { JungleHuntRenderer } from '../rendering/JungleHuntRenderer';

// #endregion

const INPUTS: Readonly<Record<string, JungleHuntInput>> = {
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
 * Owns the four-stage Jungle Hunt adventure: menus, the running game, sound, the leaderboard record
 * and the canvas binding the View's playfield directive drives.
 *
 * @public
 */
@Injectable()
export class JungleHuntViewPresenter extends ViewPresenter {
  // #region Fields

  private readonly _game = new JungleHuntGame();
  private readonly _renderer = new JungleHuntRenderer();
  private readonly _audio = new JungleHuntAudio();
  private readonly _leaderboard = inject(ArcadeLeaderboardStore);
  private _recorded = false;

  /** The visible screen: title, instructions or the running game. @public @readonly */
  public readonly screen = signal<'intro' | 'instructions' | 'game'>('intro');

  /** The latest projected game frame. @public @readonly */
  public readonly state = signal<IJungleHuntSnapshot>(this._game.snapshot);

  /** The GAME SELECT skill level for the next run. @public @readonly */
  public readonly skill = signal<1 | 2>(1);

  /** Whether a run has been started in this visit. @public @readonly */
  public readonly hasGame = signal(false);

  /** Whether the paused run may be resumed. @public @readonly */
  public readonly canContinue = computed(
    () => this.hasGame() && this.state().status !== 'gameOver',
  );

  /** Whether the playfield canvas could be created. @public @readonly */
  public readonly screenAvailable = signal(true);

  /** Whether sound is muted. @public @readonly */
  public readonly soundMuted = signal(false);

  /** Whether the playfield must let go of every held key: on menus and while paused. @public @readonly */
  public readonly inputsReleased = computed(
    () => this.screen() !== 'game' || this.state().status === 'paused',
  );

  /** Callbacks the playfield directive hands to the shared canvas controller. @public @readonly */
  public readonly canvas: IArcadeCanvasBinding<JungleHuntInput>;

  /** Returns to the Arcade catalog. @public @readonly */
  public readonly backArcadeCommand: Command<void>;

  /** Starts a fresh run at the selected skill. @public @readonly */
  public readonly newGameCommand = command<void>(() => {
    this._audio.reset();
    this._game.startNewGame({ skill: this.skill() });
    this._recorded = false;
    this.hasGame.set(true);
    this.screen.set('game');
    this.projectSnapshot();
  });

  /** Cycles the GAME SELECT skill for the next run. @public @readonly */
  public readonly selectSkillCommand = command<void>(() =>
    this.skill.update((skill) => (skill === 1 ? 2 : 1)),
  );

  /** Pauses the run and opens the title screen. @public @readonly */
  public readonly menuCommand = command<void>(() => this.openMenu('intro'));

  /** Pauses the run and opens the instructions. @public @readonly */
  public readonly instructionsCommand = command<void>(() => this.openMenu('instructions'));

  /** Returns to the preserved run. @public @readonly */
  public readonly resumeCommand = command<void>(() => {
    if (this._game.snapshot.status === 'paused') this._game.togglePause();
    this.screen.set('game');
    this.projectSnapshot();
  }, this.canContinue);

  /** Ends the run and records its result. @public @readonly */
  public readonly endGameCommand = command<void>(() => {
    this._game.endGame();
    this.screen.set('game');
    this.projectSnapshot();
  }, this.canContinue);

  /** Advances the running game while the playfield is open. @public @readonly */
  public readonly advanceFrameCommand = command<number>((elapsed) => {
    if (this.screen() !== 'game') return;
    this._game.step(elapsed);
    this.projectSnapshot();
  });

  /** Presses or releases one joystick input. @public @readonly */
  public readonly inputCommand = command<{ input: JungleHuntInput; active: boolean }>((value) => {
    if (this.screen() === 'game') this._game.setInput(value.input, value.active);
  });

  /** Releases every held joystick input. @public @readonly */
  public readonly releaseInputsCommand = command<void>(() => this._game.releaseInputs());

  /** Pauses the run. @public @readonly */
  public readonly pauseCommand = command<void>(() => {
    this._game.pause();
    this.projectSnapshot();
  });

  /** Pauses or resumes the running game. @public @readonly */
  public readonly togglePauseCommand = command<void>(
    () => {
      this._game.togglePause();
      this.projectSnapshot();
    },
    computed(() => this.screen() === 'game' && this.state().status !== 'gameOver'),
  );

  /** Mutes or unmutes sound and resumes audio for a running game. @public @readonly */
  public readonly toggleSoundCommand = command<void>(() => {
    this.soundMuted.update((muted) => !muted);
    this.enableAudio();
  });

  /** Reports that the playfield canvas is unavailable. @public @readonly */
  public readonly screenUnavailableCommand = command<void>(() => this.screenAvailable.set(false));

  // #endregion

  // #region Ctor

  /** Connects navigation, God mode, sound and the canvas callbacks to the game. @public */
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
      onDraw: (context, surface) => {
        const snapshot = this.state();
        this._renderer.draw(
          context,
          snapshot,
          surface,
          this.screen() === 'game' ? 'game' : 'intro',
        );
        if (this.screen() === 'game' && snapshot.status !== 'paused') this._audio.update(snapshot);
        surface.dataset['playerX'] = String(snapshot.player.x);
        surface.dataset['playerY'] = String(snapshot.player.y);
        surface.dataset['pose'] = snapshot.player.pose;
        surface.dataset['stage'] = snapshot.stage;
        surface.dataset['vine'] = String(snapshot.player.vine ?? -1);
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

  /** The latest immutable game frame. @public */
  public get snapshot(): IJungleHuntSnapshot {
    return this.state();
  }

  // #endregion

  // #region Methods

  private enableAudio(): void {
    if (this.screen() === 'game' && this.state().status !== 'paused') void this._audio.resume();
  }

  private openMenu(screen: 'intro' | 'instructions'): void {
    this._game.pause();
    this.screen.set(screen);
    this.projectSnapshot();
  }

  private projectSnapshot(): void {
    const snapshot = this._game.snapshot;
    this.state.set(snapshot);
    if (!this._recorded && snapshot.status === 'gameOver' && this.hasGame()) {
      this._recorded = true;
      this._leaderboard.add({
        id: crypto.randomUUID(),
        game: 'jungle-hunt',
        completedAt: new Date().toISOString(),
        score: snapshot.score,
        level: snapshot.level,
        player: 1,
        elapsedSeconds: snapshot.elapsed,
        outcome: snapshot.outcome ?? 'lost',
      });
    }
  }

  // #endregion
}
