// #region Imports

import { inject, Injectable } from '@angular/core';
import {
  DialogService,
  type IDialogRef,
} from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import { PullRequestCreateDrawerView } from '../views/drawers/PullRequestCreateDrawerView';

// #endregion

const SHEET_MAX_HEIGHT = '86dvh';

/**
 * Opens the `New pull request` sheet.
 *
 * Only one sheet is ever open: a second request draws attention to it. A stray click beside the
 * sheet keeps what was typed; Escape and `Cancel` close it.
 *
 * @public
 */
@Injectable({ providedIn: 'root' })
export class PullRequestCreateSheet {
  // #region Fields

  private readonly _dialogs = inject(DialogService);
  private _ref?: IDialogRef<undefined>;

  // #endregion

  // #region Methods

  /**
   * Opens the sheet, or draws attention to the one already open.
   *
   * @public
   */
  public open(): void {
    if (this._ref && this._dialogs.isShown(this._ref)) {
      void this._ref.requestAttention();
      return;
    }
    const ref = this._dialogs.show<undefined>(PullRequestCreateDrawerView, {
      hasBackdrop: true,
      backdropStrategy: 'own',
      clickOutsideToClose: false,
      pressEscapeToClose: true,
      size: { width: '640px' },
      maxSize: { width: '100vw', height: SHEET_MAX_HEIGHT },
    });
    // `maxSize` caps only the overlay pane; the dialog surface follows its own public
    // `--dialog-max-height`. Without it the sheet outgrows a short window, and its header, the
    // Draft switch and the create button leave the screen; capped, its content scrolls.
    ref.element.style.setProperty('--dialog-max-height', SHEET_MAX_HEIGHT);
    this._ref = ref;
    ref.closed.subscribe(() => {
      if (this._ref === ref) this._ref = undefined;
    });
  }

  // #endregion
}
