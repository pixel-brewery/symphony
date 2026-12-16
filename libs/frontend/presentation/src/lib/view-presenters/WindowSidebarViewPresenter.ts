// #region Imports

import { inject, Injectable } from '@angular/core';
import { ViewPresenter } from '@pixel-brewery/presenter-angular';
import { WindowSidebar } from '@symphony/frontend-core';
import { PresenterViewPresenter } from './PresenterViewPresenter';

// #endregion

/**
 * Presents the window sidebar view from the state and commands its parent screen's presenter owns.
 *
 * @public
 */
@Injectable()
export class WindowSidebarViewPresenter extends ViewPresenter {
  // #region Fields

  private readonly _parent = inject(PresenterViewPresenter);

  /** Navigation a routed screen puts in place of the source list, if any. @public @readonly */
  public readonly navigationOverride = inject(WindowSidebar).content;

  /** Builds the two-letter avatar text of a workspace name. @public @readonly */
  public readonly shortCodeAccessor = (value: string): string => value.slice(0, 2).toUpperCase();

  // #endregion

  // #region Properties

  /** The parent screen's `activeRepositorySlug`. @public */
  public get activeRepositorySlug(): PresenterViewPresenter['activeRepositorySlug'] {
    return this._parent.activeRepositorySlug;
  }

  /** The parent screen's `activeWorkspace`. @public */
  public get activeWorkspace(): PresenterViewPresenter['activeWorkspace'] {
    return this._parent.activeWorkspace;
  }

  /** The parent screen's `ciAvailable`. @public */
  public get ciAvailable(): PresenterViewPresenter['ciAvailable'] {
    return this._parent.ciAvailable;
  }

  /** The parent screen's `executionAvailable`. @public */
  public get executionAvailable(): PresenterViewPresenter['executionAvailable'] {
    return this._parent.executionAvailable;
  }

  /** The parent screen's `navigationGroups`. @public */
  public get navigationGroups(): PresenterViewPresenter['navigationGroups'] {
    return this._parent.navigationGroups;
  }

  /** The parent screen's `openSettingsCommand`. @public */
  public get openSettingsCommand(): PresenterViewPresenter['openSettingsCommand'] {
    return this._parent.openSettingsCommand;
  }

  /** The parent screen's `selectWorkspaceCommand`. @public */
  public get selectWorkspaceCommand(): PresenterViewPresenter['selectWorkspaceCommand'] {
    return this._parent.selectWorkspaceCommand;
  }

  /** The parent screen's `toggleSidebarCommand`. @public */
  public get toggleSidebarCommand(): PresenterViewPresenter['toggleSidebarCommand'] {
    return this._parent.toggleSidebarCommand;
  }

  /** The parent screen's `workspaceScopeAvailable`. @public */
  public get workspaceScopeAvailable(): PresenterViewPresenter['workspaceScopeAvailable'] {
    return this._parent.workspaceScopeAvailable;
  }

  /** The parent screen's `workspaces`. @public */
  public get workspaces(): PresenterViewPresenter['workspaces'] {
    return this._parent.workspaces;
  }

  // #endregion
}
