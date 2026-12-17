// #region Imports

import { inject, Injectable } from '@angular/core';
import { ViewPresenter } from '@pixel-brewery/presenter-angular';
import { ActionsViewPresenter } from './ActionsViewPresenter';

// #endregion

/**
 * Presents the actions all runs view from the state and commands its parent screen's presenter owns.
 *
 * @public
 */
@Injectable()
export class ActionsAllRunsViewPresenter extends ViewPresenter {
  // #region Fields

  private readonly _parent = inject(ActionsViewPresenter);

  // #endregion

  // #region Properties

  /** The parent screen's `isFiltered`. @public */
  public get isFiltered(): ActionsViewPresenter['isFiltered'] {
    return this._parent.isFiltered;
  }

  /** The parent screen's `localRunnerAvailable`. @public */
  public get localRunnerAvailable(): ActionsViewPresenter['localRunnerAvailable'] {
    return this._parent.localRunnerAvailable;
  }

  /** The parent screen's `now`. @public */
  public get now(): ActionsViewPresenter['now'] {
    return this._parent.now;
  }

  /** The parent screen's `overview`. @public */
  public get overview(): ActionsViewPresenter['overview'] {
    return this._parent.overview;
  }

  /** The parent screen's `repositoryNames`. @public */
  public get repositoryNames(): ActionsViewPresenter['repositoryNames'] {
    return this._parent.repositoryNames;
  }

  /** The parent screen's `showOlderRunsCommand`. @public */
  public get showOlderRunsCommand(): ActionsViewPresenter['showOlderRunsCommand'] {
    return this._parent.showOlderRunsCommand;
  }

  /** The parent screen's `sort`. @public */
  public get sort(): ActionsViewPresenter['sort'] {
    return this._parent.sort;
  }

  /** The parent screen's `viewLogCommand`. @public */
  public get viewLogCommand(): ActionsViewPresenter['viewLogCommand'] {
    return this._parent.viewLogCommand;
  }

  /** The parent screen's `runRows`. @public */
  public get runRows(): ActionsViewPresenter['runRows'] {
    return this._parent.runRows;
  }

  /** The parent screen's `runControls`. @public */
  public get runControls(): ActionsViewPresenter['runControls'] {
    return this._parent.runControls;
  }

  /** The parent screen's `openRunCommand`. @public */
  public get openRunCommand(): ActionsViewPresenter['openRunCommand'] {
    return this._parent.openRunCommand;
  }

  /** The parent screen's `openInGitHubCommand`. @public */
  public get openInGitHubCommand(): ActionsViewPresenter['openInGitHubCommand'] {
    return this._parent.openInGitHubCommand;
  }

  /** The parent screen's `rerunCommand`. @public */
  public get rerunCommand(): ActionsViewPresenter['rerunCommand'] {
    return this._parent.rerunCommand;
  }

  /** The parent screen's `runLocallyCommand`. @public */
  public get runLocallyCommand(): ActionsViewPresenter['runLocallyCommand'] {
    return this._parent.runLocallyCommand;
  }

  /** The parent screen's `stopRunCommand`. @public */
  public get stopRunCommand(): ActionsViewPresenter['stopRunCommand'] {
    return this._parent.stopRunCommand;
  }

  /** The parent screen's `cancelRunCommand`. @public */
  public get cancelRunCommand(): ActionsViewPresenter['cancelRunCommand'] {
    return this._parent.cancelRunCommand;
  }

  // #endregion
}
