// #region Imports

import { inject, Injectable } from '@angular/core';
import { DialogService } from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import { ArcadeLeaderboardDialogView } from './ArcadeLeaderboardDialogView';
import type { IArcadeLeaderboardDialogData } from './IArcadeLeaderboardDialogData';

// #endregion

/**
 * Opens the consolidated Arcade leaderboard with every game's ranked completed results.
 *
 * @public
 */
@Injectable({ providedIn: 'root' })
export class ArcadeLeaderboardDialog {
  // #region Fields

  private readonly _dialogs = inject(DialogService);

  // #endregion

  // #region Methods

  /**
   * Shows the leaderboard for the supplied results.
   *
   * @param entries - The recorded results the leaderboard ranks.
   * @public
   */
  public open(entries: IArcadeLeaderboardDialogData['entries']): void {
    this._dialogs.show<IArcadeLeaderboardDialogData>(ArcadeLeaderboardDialogView, {
      data: { entries },
      hasBackdrop: true,
      backdropStrategy: 'own',
      clickOutsideToClose: true,
      pressEscapeToClose: true,
      size: { width: '52rem', height: '90dvh' },
      minSize: { width: '20rem' },
      maxSize: { width: '100vw', height: '100dvh' },
    });
  }

  // #endregion
}
