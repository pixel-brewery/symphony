// #region Imports

import { inject, Injectable } from '@angular/core';
import { ViewPresenter } from '@pixel-brewery/presenter-angular';
import { mosaikEventText } from '../forms/mosaikEventText';
import { SettingsViewPresenter } from './SettingsViewPresenter';

// #endregion

/**
 * Presents the settings sidebar view from the state and commands its parent screen's presenter owns.
 *
 * @public
 */
@Injectable()
export class SettingsSidebarViewPresenter extends ViewPresenter {
  // #region Fields

  private readonly _parent = inject(SettingsViewPresenter);

  /** Builds the two-letter avatar text of a workspace name. @public @readonly */
  public readonly shortCodeAccessor = (value: string): string => value.slice(0, 2).toUpperCase();

  /** Reads the typed text from a Mosaik search-box event. @public @readonly */
  public readonly eventText = (event: unknown): string => mosaikEventText(event) ?? '';

  // #endregion

  // #region Properties

  /** The parent screen's `catalog`. @public */
  public get catalog(): SettingsViewPresenter['catalog'] {
    return this._parent.catalog;
  }

  /** The parent screen's `expandedWorkspaceId`. @public */
  public get expandedWorkspaceId(): SettingsViewPresenter['expandedWorkspaceId'] {
    return this._parent.expandedWorkspaceId;
  }

  /** The parent screen's `globalSettingsSection`. @public */
  public get globalSettingsSection(): SettingsViewPresenter['globalSettingsSection'] {
    return this._parent.globalSettingsSection;
  }

  /** The parent screen's `openSettingsWorkspaceCommand`. @public */
  public get openSettingsWorkspaceCommand(): SettingsViewPresenter['openSettingsWorkspaceCommand'] {
    return this._parent.openSettingsWorkspaceCommand;
  }

  /** The parent screen's `openWorkspaceSectionCommand`. @public */
  public get openWorkspaceSectionCommand(): SettingsViewPresenter['openWorkspaceSectionCommand'] {
    return this._parent.openWorkspaceSectionCommand;
  }

  /** The parent screen's `searchCommand`. @public */
  public get searchCommand(): SettingsViewPresenter['searchCommand'] {
    return this._parent.searchCommand;
  }

  /** The parent screen's `searchQuery`. @public */
  public get searchQuery(): SettingsViewPresenter['searchQuery'] {
    return this._parent.searchQuery;
  }

  /** The parent screen's `searching`. @public */
  public get searching(): SettingsViewPresenter['searching'] {
    return this._parent.searching;
  }

  /** The parent screen's `selectGlobalSettingsSectionCommand`. @public */
  public get selectGlobalSettingsSectionCommand(): SettingsViewPresenter['selectGlobalSettingsSectionCommand'] {
    return this._parent.selectGlobalSettingsSectionCommand;
  }

  /** The parent screen's `settingsWorkspace`. @public */
  public get settingsWorkspace(): SettingsViewPresenter['settingsWorkspace'] {
    return this._parent.settingsWorkspace;
  }

  /** The parent screen's `settingsWorkspaceId`. @public */
  public get settingsWorkspaceId(): SettingsViewPresenter['settingsWorkspaceId'] {
    return this._parent.settingsWorkspaceId;
  }

  /** The parent screen's `symphonySections`. @public */
  public get symphonySections(): SettingsViewPresenter['symphonySections'] {
    return this._parent.symphonySections;
  }

  /** The parent screen's `workspaceSettingsSection`. @public */
  public get workspaceSettingsSection(): SettingsViewPresenter['workspaceSettingsSection'] {
    return this._parent.workspaceSettingsSection;
  }

  /** The parent screen's `workspaces`. @public */
  public get workspaces(): SettingsViewPresenter['workspaces'] {
    return this._parent.workspaces;
  }

  /** The parent screen's `workspacesSection`. @public */
  public get workspacesSection(): SettingsViewPresenter['workspacesSection'] {
    return this._parent.workspacesSection;
  }

  // #endregion
}
