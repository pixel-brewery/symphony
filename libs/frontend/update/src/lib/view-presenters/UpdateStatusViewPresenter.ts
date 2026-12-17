// #region Imports

import { inject, Injectable } from '@angular/core';
import { ViewPresenter } from '@pixel-brewery/presenter-angular';
import { UpdateSettingsCardViewPresenter } from './UpdateSettingsCardViewPresenter';

// #endregion

/**
 * Presents the update status view from the state and commands its parent screen's presenter owns.
 *
 * @public
 */
@Injectable()
export class UpdateStatusViewPresenter extends ViewPresenter {
  // #region Fields

  private readonly _parent = inject(UpdateSettingsCardViewPresenter);

  // #endregion

  // #region Properties

  /** The parent screen's `updates`. @public */
  public get updates(): UpdateSettingsCardViewPresenter['updates'] {
    return this._parent.updates;
  }

  // #endregion
}
