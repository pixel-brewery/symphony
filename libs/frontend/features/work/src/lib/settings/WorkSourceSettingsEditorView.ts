// #region Imports

import { NgTemplateOutlet } from '@angular/common';
import { View, provideViewPresenter } from '@pixel-brewery/presenter-angular';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  TranslateDirective,
  AvatarComponent,
  ButtonComponent,
  DialogContentDirective,
  DialogFooterDirective,
  DialogHeaderComponent,
  DialogHeaderDirective,
  ExpanderComponent,
  MessageComponent,
  PasswordBoxComponent,
  SearchBoxComponent,
  SelectComponent,
  SelectItemComponent,
  SkeletonComponent,
  TextBoxComponent,
  TextComponent,
  ToggleSwitchComponent,
  TypographyDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import { SettingsConditionalComponent, SettingsRowComponent } from '@symphony/frontend-setting';
import { SelectionAppearancePipe } from '@symphony/frontend-ui';
import { AzureDevOpsValidationIssuesLabelPipe } from './AzureDevOpsValidationIssuesLabelPipe';
import { WorkSourceSettingsEditorViewPresenter } from './WorkSourceSettingsEditorViewPresenter';
import { NextFrameRefreshDirective } from '@symphony/frontend-core';

// #endregion

/** The GitHub Projects board and Azure DevOps source sheets of the Settings window. @public */
@Component({
  selector: 'symphony-work-source-settings-editor-view',
  host: { class: 'block' },
  imports: [
    NextFrameRefreshDirective,
    TranslateDirective,
    AvatarComponent,
    AzureDevOpsValidationIssuesLabelPipe,
    ButtonComponent,
    DialogContentDirective,
    DialogFooterDirective,
    DialogHeaderComponent,
    DialogHeaderDirective,
    ExpanderComponent,
    MessageComponent,
    NgTemplateOutlet,
    PasswordBoxComponent,
    SearchBoxComponent,
    SelectComponent,
    SelectItemComponent,
    SelectionAppearancePipe,
    SettingsConditionalComponent,
    SettingsRowComponent,
    SkeletonComponent,
    TextBoxComponent,
    TextComponent,
    ToggleSwitchComponent,
    TypographyDirective,
  ],
  providers: [provideViewPresenter(WorkSourceSettingsEditorViewPresenter)],
  templateUrl: './WorkSourceSettingsEditorView.html',
  styleUrl: './WorkSourceSettingsEditorView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkSourceSettingsEditorView extends View<WorkSourceSettingsEditorViewPresenter> {}
