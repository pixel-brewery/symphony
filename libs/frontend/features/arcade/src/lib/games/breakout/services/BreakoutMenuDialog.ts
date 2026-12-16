// #region Imports

import { inject, Injectable } from '@angular/core';
import {
  DialogService,
  type IDialogRef,
} from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import { take } from 'rxjs';
import type { BreakoutMenuDialogResult } from '../views/BreakoutMenuDialogResult';
import { BreakoutMenuDialogView } from '../views/BreakoutMenuDialogView';
import type { IBreakoutMenuDialogData } from '../views/IBreakoutMenuDialogData';

// #endregion

/**
 * Opens the Breakout game menu and reports the operator's decision once the dialog is gone.
 *
 * @public
 */
@Injectable({ providedIn: 'root' })
export class BreakoutMenuDialog {
  // #region Fields

  private readonly _dialogs = inject(DialogService);

  // #endregion

  // #region Methods

  /**
   * Shows the menu.
   *
   * The decision is reported only after the overlay has detached and its portal content is
   * removed, so focus and keyboard input return to the game screen rather than to a dialog that is
   * still being torn down.
   *
   * @param data - Whether the current game can continue and the setup to start from.
   * @param settled - Receives the confirmed decision, or `undefined` when the menu was dismissed.
   * @returns The open menu, so its owner can close it.
   * @public
   */
  public open(
    data: IBreakoutMenuDialogData,
    settled: (decision: BreakoutMenuDialogResult | undefined) => void,
  ): IDialogRef<IBreakoutMenuDialogData, BreakoutMenuDialogResult> {
    const dialog = this._dialogs.show<IBreakoutMenuDialogData, BreakoutMenuDialogResult>(
      BreakoutMenuDialogView,
      {
        data,
        hasBackdrop: true,
        backdropStrategy: 'own',
        clickOutsideToClose: false,
        pressEscapeToClose: true,
        size: { width: '50rem', height: '90dvh' },
        minSize: { width: '20rem' },
        maxSize: { width: '100vw', height: '100dvh' },
      },
    );
    let decision: BreakoutMenuDialogResult | undefined;
    dialog.closed.pipe(take(1)).subscribe((result) => {
      decision = result.reason === 'positive' ? result.result : undefined;
    });
    dialog.overlayRef
      .detachments()
      .pipe(take(1))
      .subscribe(() => {
        const settleAfterPortalCleanup = (): void => {
          if (dialog.overlayRef.overlayElement.childElementCount > 0) {
            requestAnimationFrame(settleAfterPortalCleanup);
            return;
          }
          settled(decision);
        };
        requestAnimationFrame(settleAfterPortalCleanup);
      });
    return dialog;
  }

  // #endregion
}
