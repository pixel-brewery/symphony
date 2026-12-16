// #region Imports

import { inject, Injectable } from '@angular/core';
import { DialogService } from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import { firstValueFrom } from 'rxjs';
import type { DeliveryGroupAssessmentMode } from '../view-presenters/DeliveryGroupAssessmentMode';
import { DeliveryGroupModeDialogView } from '../views/dialogs/DeliveryGroupModeDialogView';

// #endregion

/**
 * Asks how a new delivery group is assessed before it is proposed.
 *
 * @public
 */
@Injectable({ providedIn: 'root' })
export class DeliveryGroupModeDialog {
  // #region Fields

  private readonly _dialogs = inject(DialogService);

  // #endregion

  // #region Methods

  /**
   * Shows the choice and resolves with the confirmed mode.
   *
   * @returns The chosen assessment mode, or `undefined` when the dialog was dismissed.
   * @public
   */
  public async choose(): Promise<DeliveryGroupAssessmentMode | undefined> {
    const dialog = this._dialogs.show<undefined, DeliveryGroupAssessmentMode>(
      DeliveryGroupModeDialogView,
      {
        hasBackdrop: true,
        backdropStrategy: 'own',
        clickOutsideToClose: false,
        pressEscapeToClose: true,
        size: { width: '34rem' },
        minSize: { width: '20rem' },
        maxSize: { width: '100vw' },
      },
    );
    const result = await firstValueFrom(dialog.closed);
    return result.reason === 'positive' ? result.result : undefined;
  }

  // #endregion
}
