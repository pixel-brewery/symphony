// #region Imports

import { inject, Injectable, signal } from '@angular/core';
import { command, type Command, ViewPresenter } from '@pixel-brewery/presenter-angular';
import { ActionsViewPresenter } from './ActionsViewPresenter';

// #endregion

/**
 * Presents the actions workflow view from the state and commands its parent screen's presenter owns.
 *
 * @public
 */
@Injectable()
export class ActionsWorkflowViewPresenter extends ViewPresenter {
  // #region Fields

  private readonly _parent = inject(ActionsViewPresenter);

  /** The failed run whose diagnosis is expanded. @public @readonly */
  public readonly expandedDiagnosisId = signal<string | undefined>(undefined);

  /** Expands one failed run's diagnosis, or collapses it with `undefined`. @public @readonly */
  public readonly expandDiagnosisCommand: Command<string | undefined> = command<string | undefined>(
    (runId) => this.expandedDiagnosisId.set(runId),
  );

  /** Expands a failed run's diagnosis, or collapses it when it is the expanded one. @public @readonly */
  public readonly toggleDiagnosisCommand: Command<string> = command<string>((runId) =>
    this.expandedDiagnosisId.update((expanded) => (expanded === runId ? undefined : runId)),
  );

  // #endregion

  // #region Properties

  /** The parent screen's `cancelDispatchCommand`. @public */
  public get cancelDispatchCommand(): ActionsViewPresenter['cancelDispatchCommand'] {
    return this._parent.cancelDispatchCommand;
  }

  /** The parent screen's `confirmDispatchCommand`. @public */
  public get confirmDispatchCommand(): ActionsViewPresenter['confirmDispatchCommand'] {
    return this._parent.confirmDispatchCommand;
  }

  /** The parent screen's `dispatchInputs`. @public */
  public get dispatchInputs(): ActionsViewPresenter['dispatchInputs'] {
    return this._parent.dispatchInputs;
  }

  /** The parent screen's `dispatchProposal`. @public */
  public get dispatchProposal(): ActionsViewPresenter['dispatchProposal'] {
    return this._parent.dispatchProposal;
  }

  /** The parent screen's `dispatchRef`. @public */
  public get dispatchRef(): ActionsViewPresenter['dispatchRef'] {
    return this._parent.dispatchRef;
  }

  /** The parent screen's `dispatchWorkflowCommand`. @public */
  public get dispatchWorkflowCommand(): ActionsViewPresenter['dispatchWorkflowCommand'] {
    return this._parent.dispatchWorkflowCommand;
  }

  /** The parent screen's `dispatchWorkflowLocallyCommand`. @public */
  public get dispatchWorkflowLocallyCommand(): ActionsViewPresenter['dispatchWorkflowLocallyCommand'] {
    return this._parent.dispatchWorkflowLocallyCommand;
  }

  /** The parent screen's `dispatchingWorkflowId`. @public */
  public get dispatchingWorkflowId(): ActionsViewPresenter['dispatchingWorkflowId'] {
    return this._parent.dispatchingWorkflowId;
  }

  /** The parent screen's `failedStep`. @public */
  public get failedStep(): ActionsViewPresenter['failedStep'] {
    return this._parent.failedStep;
  }

  /** The parent screen's `fixWithAi`. @public */
  public get fixWithAi(): ActionsViewPresenter['fixWithAi'] {
    return this._parent.fixWithAi;
  }

  /** The parent screen's `fixWithAiCommand`. @public */
  public get fixWithAiCommand(): ActionsViewPresenter['fixWithAiCommand'] {
    return this._parent.fixWithAiCommand;
  }

  /** The parent screen's `fixingRunId`. @public */
  public get fixingRunId(): ActionsViewPresenter['fixingRunId'] {
    return this._parent.fixingRunId;
  }

  /** The parent screen's `localCiEnabled`. @public */
  public get localCiEnabled(): ActionsViewPresenter['localCiEnabled'] {
    return this._parent.localCiEnabled;
  }

  /** The parent screen's `localRunnerBusy`. @public */
  public get localRunnerBusy(): ActionsViewPresenter['localRunnerBusy'] {
    return this._parent.localRunnerBusy;
  }

  /** The parent screen's `localWorkflowDispatchBusy`. @public */
  public get localWorkflowDispatchBusy(): ActionsViewPresenter['localWorkflowDispatchBusy'] {
    return this._parent.localWorkflowDispatchBusy;
  }

  /** The parent screen's `now`. @public */
  public get now(): ActionsViewPresenter['now'] {
    return this._parent.now;
  }

  /** The parent screen's `openAutomationSettingsCommand`. @public */
  public get openAutomationSettingsCommand(): ActionsViewPresenter['openAutomationSettingsCommand'] {
    return this._parent.openAutomationSettingsCommand;
  }

  /** The parent screen's `recovery`. @public */
  public get recovery(): ActionsViewPresenter['recovery'] {
    return this._parent.recovery;
  }

  /** The parent screen's `selectedRun`. @public */
  public get selectedRun(): ActionsViewPresenter['selectedRun'] {
    return this._parent.selectedRun;
  }

  /** The parent screen's `selectedWorkflow`. @public */
  public get selectedWorkflow(): ActionsViewPresenter['selectedWorkflow'] {
    return this._parent.selectedWorkflow;
  }

  /** The parent screen's `selectedWorkflowHasRuns`. @public */
  public get selectedWorkflowHasRuns(): ActionsViewPresenter['selectedWorkflowHasRuns'] {
    return this._parent.selectedWorkflowHasRuns;
  }

  /** The parent screen's `updateDispatchInputCommand`. @public */
  public get updateDispatchInputCommand(): ActionsViewPresenter['updateDispatchInputCommand'] {
    return this._parent.updateDispatchInputCommand;
  }

  /** The parent screen's `workflowRuns`. @public */
  public get workflowRuns(): ActionsViewPresenter['workflowRuns'] {
    return this._parent.workflowRuns;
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
