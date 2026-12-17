// #region Imports

import { computed, inject, Injectable } from '@angular/core';
import { ViewPresenter } from '@pixel-brewery/presenter-angular';
import { CiSettingsViewPresenter } from './CiSettingsViewPresenter';

// #endregion

/**
 * Presents the workspace local ci card view from the state and commands its parent screen's presenter owns.
 *
 * @public
 */
@Injectable()
export class WorkspaceLocalCiCardViewPresenter extends ViewPresenter {
  // #region Fields

  private readonly _parent = inject(CiSettingsViewPresenter);

  /**
   * Changes whenever the card's local-run activation changes, so the card checks itself once more
   * on the next frame.
   *
   * @public
   * @readonly
   */
  public readonly refreshTrigger = computed(() => {
    const workspace = this._parent.workspace();
    return workspace ? [this._parent.workspaceLocalCiEnabled()(workspace.id)] : false;
  });

  // #endregion

  // #region Properties

  /** The parent screen's `commitSetupScriptCommand`. @public */
  public get commitSetupScriptCommand(): CiSettingsViewPresenter['commitSetupScriptCommand'] {
    return this._parent.commitSetupScriptCommand;
  }

  /** The parent screen's `configurationBusy`. @public */
  public get configurationBusy(): CiSettingsViewPresenter['configurationBusy'] {
    return this._parent.configurationBusy;
  }

  /** The parent screen's `effectiveRunnerImageReleaseTag`. @public */
  public get effectiveRunnerImageReleaseTag(): CiSettingsViewPresenter['effectiveRunnerImageReleaseTag'] {
    return this._parent.effectiveRunnerImageReleaseTag;
  }

  /** The parent screen's `refreshRunnerImagesCommand`. @public */
  public get refreshRunnerImagesCommand(): CiSettingsViewPresenter['refreshRunnerImagesCommand'] {
    return this._parent.refreshRunnerImagesCommand;
  }

  /** The parent screen's `runnerImageBusy`. @public */
  public get runnerImageBusy(): CiSettingsViewPresenter['runnerImageBusy'] {
    return this._parent.runnerImageBusy;
  }

  /** The parent screen's `runnerImageCatalog`. @public */
  public get runnerImageCatalog(): CiSettingsViewPresenter['runnerImageCatalog'] {
    return this._parent.runnerImageCatalog;
  }

  /** The parent screen's `runnerImageEntries`. @public */
  public get runnerImageEntries(): CiSettingsViewPresenter['runnerImageEntries'] {
    return this._parent.runnerImageEntries;
  }

  /** The parent screen's `runnerImageHint`. @public */
  public get runnerImageHint(): CiSettingsViewPresenter['runnerImageHint'] {
    return this._parent.runnerImageHint;
  }

  /** The parent screen's `runnerImageSelection`. @public */
  public get runnerImageSelection(): CiSettingsViewPresenter['runnerImageSelection'] {
    return this._parent.runnerImageSelection;
  }

  /** The parent screen's `selectRunnerImageCommand`. @public */
  public get selectRunnerImageCommand(): CiSettingsViewPresenter['selectRunnerImageCommand'] {
    return this._parent.selectRunnerImageCommand;
  }

  /** The parent screen's `setupScript`. @public */
  public get setupScript(): CiSettingsViewPresenter['setupScript'] {
    return this._parent.setupScript;
  }

  /** The parent screen's `store`. @public */
  public get store(): CiSettingsViewPresenter['store'] {
    return this._parent.store;
  }

  /** The parent screen's `updateSetupScriptCommand`. @public */
  public get updateSetupScriptCommand(): CiSettingsViewPresenter['updateSetupScriptCommand'] {
    return this._parent.updateSetupScriptCommand;
  }

  /** The parent screen's `updateWorkspaceLocalCiCommand`. @public */
  public get updateWorkspaceLocalCiCommand(): CiSettingsViewPresenter['updateWorkspaceLocalCiCommand'] {
    return this._parent.updateWorkspaceLocalCiCommand;
  }

  /** The parent screen's `workspaceLocalCiEnabled`. @public */
  public get workspaceLocalCiEnabled(): CiSettingsViewPresenter['workspaceLocalCiEnabled'] {
    return this._parent.workspaceLocalCiEnabled;
  }

  /** The parent screen's `workspaceRepositories`. @public */
  public get workspaceRepositories(): CiSettingsViewPresenter['workspaceRepositories'] {
    return this._parent.workspaceRepositories;
  }

  /** The parent screen's `workspace`. @public */
  public get workspace(): CiSettingsViewPresenter['workspace'] {
    return this._parent.workspace;
  }

  // #endregion
}
