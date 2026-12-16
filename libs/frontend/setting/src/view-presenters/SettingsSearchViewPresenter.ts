// #region Imports

import { inject, Injectable } from '@angular/core';
import { ViewPresenter } from '@pixel-brewery/presenter-angular';
import { SettingsViewPresenter } from './SettingsViewPresenter';

// #endregion

/**
 * Presents the settings search view from the state and commands its parent screen's presenter owns.
 *
 * @public
 */
@Injectable()
export class SettingsSearchViewPresenter extends ViewPresenter {
  // #region Fields

  private readonly _parent = inject(SettingsViewPresenter);

  // #endregion

  // #region Properties

  /** The parent screen's `openSearchResultCommand`. @public */
  public get openSearchResultCommand(): SettingsViewPresenter['openSearchResultCommand'] {
    return this._parent.openSearchResultCommand;
  }

  /** The parent screen's `searchGroups`. @public */
  public get searchGroups(): SettingsViewPresenter['searchGroups'] {
    return this._parent.searchGroups;
  }

  /** The parent screen's `searchQuery`. @public */
  public get searchQuery(): SettingsViewPresenter['searchQuery'] {
    return this._parent.searchQuery;
  }

  // #endregion
}
