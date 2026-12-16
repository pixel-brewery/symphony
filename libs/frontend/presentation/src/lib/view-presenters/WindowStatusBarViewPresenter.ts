// #region Imports

import { inject, Injectable } from '@angular/core';
import { ViewPresenter } from '@pixel-brewery/presenter-angular';
import { PresenterViewPresenter } from './PresenterViewPresenter';

// #endregion

/**
 * Presents the window status bar view from the state and commands its parent screen's presenter owns.
 *
 * @public
 */
@Injectable()
export class WindowStatusBarViewPresenter extends ViewPresenter {
  // #region Fields

  private readonly _parent = inject(PresenterViewPresenter);

  // #endregion

  // #region Properties

  /** The parent screen's `downloadUpdateCommand`. @public */
  public get downloadUpdateCommand(): PresenterViewPresenter['downloadUpdateCommand'] {
    return this._parent.downloadUpdateCommand;
  }

  /** The parent screen's `installUpdateCommand`. @public */
  public get installUpdateCommand(): PresenterViewPresenter['installUpdateCommand'] {
    return this._parent.installUpdateCommand;
  }

  /** The parent screen's `now`. @public */
  public get now(): PresenterViewPresenter['now'] {
    return this._parent.now;
  }

  /** The parent screen's `syncBusy`. @public */
  public get syncBusy(): PresenterViewPresenter['syncBusy'] {
    return this._parent.syncBusy;
  }

  /** The parent screen's `syncState`. @public */
  public get syncState(): PresenterViewPresenter['syncState'] {
    return this._parent.syncState;
  }

  /** The parent screen's `synchronizeCommand`. @public */
  public get synchronizeCommand(): PresenterViewPresenter['synchronizeCommand'] {
    return this._parent.synchronizeCommand;
  }

  /** The parent screen's `updates`. @public */
  public get updates(): PresenterViewPresenter['updates'] {
    return this._parent.updates;
  }

  // #endregion
}
