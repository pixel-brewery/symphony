// #region Imports

import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { command, ViewPresenter } from '@pixel-brewery/presenter-angular';
import { PresenterViewPresenter } from './PresenterViewPresenter';

// #endregion

/**
 * Presents the run panel view from the state and commands its parent screen's presenter owns.
 *
 * @public
 */
@Injectable()
export class RunPanelViewPresenter extends ViewPresenter {
  // #region Fields

  private readonly _parent = inject(PresenterViewPresenter);

  private readonly _router = inject(Router);

  /** Opens the active workspace's AI team settings. @public @readonly */
  public readonly openAiTeamCommand = command<void>(() => {
    const workspaceId = this._parent.activeWorkspace()?.id;
    void this._router.navigate(['/main/settings'], {
      queryParams: { ...(workspaceId ? { workspace: workspaceId } : {}), section: 'team' },
    });
  });

  // #endregion

  // #region Properties

  /** The parent screen's `activeActionRunCount`. @public */
  public get activeActionRunCount(): PresenterViewPresenter['activeActionRunCount'] {
    return this._parent.activeActionRunCount;
  }

  /** The parent screen's `agentRows`. @public */
  public get agentRows(): PresenterViewPresenter['agentRows'] {
    return this._parent.agentRows;
  }

  /** The parent screen's `ciAvailable`. @public */
  public get ciAvailable(): PresenterViewPresenter['ciAvailable'] {
    return this._parent.ciAvailable;
  }

  /** The parent screen's `currentActionRuns`. @public */
  public get currentActionRuns(): PresenterViewPresenter['currentActionRuns'] {
    return this._parent.currentActionRuns;
  }

  /** The parent screen's `executionAvailable`. @public */
  public get executionAvailable(): PresenterViewPresenter['executionAvailable'] {
    return this._parent.executionAvailable;
  }

  /** The parent screen's `openAgentCommand`. @public */
  public get openAgentCommand(): PresenterViewPresenter['openAgentCommand'] {
    return this._parent.openAgentCommand;
  }

  /** The parent screen's `openRailRunCommand`. @public */
  public get openRailRunCommand(): PresenterViewPresenter['openRailRunCommand'] {
    return this._parent.openRailRunCommand;
  }

  /** The parent screen's `removeQueuedRunCommand`. @public */
  public get removeQueuedRunCommand(): PresenterViewPresenter['removeQueuedRunCommand'] {
    return this._parent.removeQueuedRunCommand;
  }

  /** The parent screen's `selectRunViewCommand`. @public */
  public get selectRunViewCommand(): PresenterViewPresenter['selectRunViewCommand'] {
    return this._parent.selectRunViewCommand;
  }

  /** The parent screen's `selectedRunView`. @public */
  public get selectedRunView(): PresenterViewPresenter['selectedRunView'] {
    return this._parent.selectedRunView;
  }

  /** The parent screen's `waitingAgentSteps`. @public */
  public get waitingAgentSteps(): PresenterViewPresenter['waitingAgentSteps'] {
    return this._parent.waitingAgentSteps;
  }

  // #endregion
}
