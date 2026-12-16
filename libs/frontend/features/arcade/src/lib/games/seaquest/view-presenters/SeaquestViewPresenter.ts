// #region Imports

import { computed, DestroyRef, effect, inject, Injectable, signal } from '@angular/core';
import { form } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { command, type Command, ViewPresenter } from '@pixel-brewery/presenter-angular';
import { ArcadeGodModeStore } from '../../../god-mode/ArcadeGodModeStore';
import { ArcadeLeaderboardStore } from '../../../leaderboard/ArcadeLeaderboardStore';
import type { IArcadeCanvasBinding } from '../../shared/browser/IArcadeCanvasBinding';
import { SeaquestAudio } from '../audio/SeaquestAudio';
import type { ISeaquestSnapshot } from '../model/ISeaquestSnapshot';
import { SeaquestGame } from '../model/SeaquestGame';
import type { SeaquestInput } from '../model/SeaquestInput';
import { SeaquestRenderer } from '../rendering/SeaquestRenderer';

// #endregion

const INPUTS: Readonly<Record<string, SeaquestInput>> = {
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
 * Owns the Seaquest game: console switches, menus, the running cartridge, sound, the per-player
 * leaderboard records and the canvas binding the View's playfield directive drives.
 *
 * @public
 */
@Injectable()
export class SeaquestViewPresenter extends ViewPresenter {
  // #region Fields

  private readonly _game = new SeaquestGame();
  private readonly _godMode = inject(ArcadeGodModeStore);
  private readonly _leaderboard = inject(ArcadeLeaderboardStore);
  private readonly _renderer = new SeaquestRenderer();
  private readonly _audio = new SeaquestAudio();
  private readonly _recorded = new Set<number>();
  private readonly _setup = signal({ players: '1', difficultyA: 'B', difficultyB: 'B' });
  private _snapshot = this._game.snapshot;

  /** The visible screen: title, instructions or the running game. @public @readonly */
  public readonly screen = signal<'intro' | 'instructions' | 'game'>('intro');

  /** The cartridge's lifecycle stage. @public @readonly */
  public readonly status = signal<ISeaquestSnapshot['status']>(this._snapshot.status);

  /** The current player's total. @public @readonly */
  public readonly score = signal(0);

  /** The divers currently in the hold. @public @readonly */
  public readonly divers = signal(0);

  /** The remaining air in the original 64-unit gauge. @public @readonly */
  public readonly oxygen = signal(64);

  /** The one-based completed-batch progression. @public @readonly */
  public readonly level = signal(1);

  /** The current alternating player. @public @readonly */
  public readonly player = signal<1 | 2>(1);

  /** The final and ongoing scores of each selected player. @public @readonly */
  public readonly players = signal(this._snapshot.players);

  /** Whether a game has been started in this visit. @public @readonly */
  public readonly hasGame = signal(false);

  /** The pending console switches, applied only when starting a new game. @public @readonly */
  public readonly setupForm = form(this._setup);

  /** The selected number of alternating players. @public @readonly */
  public readonly selectedPlayers = computed(() => Number(this._setup().players));

  /** Whether the title screen offers to continue the running game. @public @readonly */
  public readonly canContinue = computed(
    () => this.hasGame() && this.status() !== 'gameOver' && this.status() !== 'completed',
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
  public readonly canvas: IArcadeCanvasBinding<SeaquestInput>;

  /** Returns to the Arcade catalog. @public @readonly */
  public readonly backArcadeCommand: Command<void>;

  /** Starts a new game with the pending console switches. @public @readonly */
  public readonly newGameCommand = command<void>(() => {
    const setup = this._setup();
    this._audio.reset();
    this._recorded.clear();
    this._game.newGame({
      players: setup.players === '2' ? 2 : 1,
      difficultyA: setup.difficultyA === 'A' ? 'A' : 'B',
      difficultyB: setup.difficultyB === 'A' ? 'A' : 'B',
    });
    this.hasGame.set(true);
    this.screen.set('game');
    this.projectSnapshot();
  });

  /** Restarts with the running game's console settings. @public @readonly */
  public readonly resetCommand = command<void>(() => {
    this._audio.reset();
    this._recorded.clear();
    this._game.newGame(this._snapshot.options);
    this.screen.set('game');
    this.projectSnapshot();
  });

  /** Pauses the game and opens the title screen with its options. @public @readonly */
  public readonly menuCommand = command<void>(() => this.openMenu('intro'));

  /** Pauses the game and opens the rules and controls. @public @readonly */
  public readonly instructionsCommand = command<void>(() => this.openMenu('instructions'));

  /** Returns to the running game without changing its console settings. @public @readonly */
  public readonly resumeCommand = command<void>(() => {
    if (this._game.snapshot.status === 'paused') this._game.togglePause();
    this.screen.set('game');
    this.projectSnapshot();
  }, this.canContinue);

  /** Advances the game while its playfield is open. @public @readonly */
  public readonly advanceFrameCommand = command<number>((elapsed) => {
    if (this.screen() !== 'game') return;
    this._game.step(elapsed);
    this.projectSnapshot();
  });

  /** Presses or releases one joystick control. @public @readonly */
  public readonly inputCommand = command<{ input: SeaquestInput; active: boolean }>((value) => {
    if (this.screen() !== 'game') return;
    this._game.setInput(value.input, value.active);
  });

  /** Pauses the game. @public @readonly */
  public readonly pauseCommand = command<void>(() => {
    this._game.pause();
    this.projectSnapshot();
  });

  /** Releases every held control. @public @readonly */
  public readonly releaseInputsCommand = command<void>(() => this._game.releaseInputs());

  /** Pauses or resumes the running game, keeping its exact state. @public @readonly */
  public readonly togglePauseCommand = command<void>(() => {
    this._game.togglePause();
    this.projectSnapshot();
  }, this.canContinue);

  /** Mutes or unmutes sound and resumes audio for a running game. @public @readonly */
  public readonly toggleSoundCommand = command<void>(() => {
    this.soundMuted.update((muted) => !muted);
    this.enableAudio();
  });

  // #endregion

  // #region Ctor

  /** Connects navigation, god mode, sound and the canvas callbacks to the game. @public */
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
      onDraw: (context, element) => {
        this._renderer.draw(
          context,
          this._snapshot,
          element,
          this.screen() === 'game' ? 'game' : 'intro',
        );
        if (this.screen() === 'game') this._audio.consume(this._snapshot.soundEvents);
        element.dataset['playerX'] = String(this._snapshot.player.x);
        element.dataset['playerY'] = String(this._snapshot.player.y);
      },
      onInput: (input, active) => this.inputCommand.execute({ input, active }),
      onReleaseInputs: () => this.releaseInputsCommand.execute(),
      onPause: () => this.pauseCommand.execute(),
      onTogglePause: () => this.togglePauseCommand.execute(),
      onAudioResume: () => this.enableAudio(),
      onAudioSuspend: () => this._audio.suspend(),
      onUnavailable: () => this.screenAvailable.set(false),
    };
    effect(() => this._game.setGodMode(this._godMode.enabled()));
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

  /** The running game's latest snapshot, for rendering and behavioural checks. @public */
  public get snapshot(): ISeaquestSnapshot {
    return this._snapshot;
  }

  // #endregion

  // #region Methods

  private enableAudio(): void {
    if (this.screen() === 'game' && this.status() !== 'paused') void this._audio.resume();
  }

  private openMenu(screen: 'intro' | 'instructions'): void {
    this._game.pause();
    this.screen.set(screen);
    this.projectSnapshot();
  }

  private projectSnapshot(): void {
    const snapshot = this._game.snapshot;
    this._snapshot = snapshot;
    this.status.set(snapshot.status);
    this.score.set(snapshot.score);
    this.divers.set(snapshot.divers);
    this.oxygen.set(snapshot.oxygen);
    this.level.set(snapshot.level);
    this.player.set(snapshot.currentPlayer);
    this.players.set(snapshot.players);
    for (const player of snapshot.players) {
      if (!player.outcome || this._recorded.has(player.player)) continue;
      this._recorded.add(player.player);
      this._leaderboard.add({
        id: crypto.randomUUID(),
        game: 'seaquest',
        completedAt: new Date().toISOString(),
        score: player.score,
        level: player.level,
        player: player.player,
        elapsedSeconds: player.elapsedSeconds,
        outcome: player.outcome,
      });
    }
  }

  // #endregion
}
