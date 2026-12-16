// #region Imports

import { NgTemplateOutlet } from '@angular/common';
import { View, provideViewPresenter } from '@pixel-brewery/presenter-angular';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  TranslateDirective,
  ButtonComponent,
  ChoiceComponent,
  ChoiceGroupComponent,
  DialogContentDirective,
  DialogFooterDirective,
  DialogHeaderComponent,
  DialogHeaderDirective,
  ExpanderComponent,
  MessageComponent,
  PasswordBoxComponent,
  SelectComponent,
  SelectItemComponent,
  SkeletonComponent,
  TextBoxComponent,
  TextComponent,
  TypographyDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import { SettingsConditionalComponent, SettingsRowComponent } from '@symphony/frontend-setting';
import {
  AiAccountStatusPipe,
  AiRuntimeStatusPipe,
  AiValidationIssuesLabelPipe,
  ConnectionIconPipe,
} from '@symphony/frontend-ui';
import { AiAccountSettingsEditorViewPresenter } from './AiAccountSettingsEditorViewPresenter';
import { NextFrameRefreshDirective } from '@symphony/frontend-core';

// #endregion

/** The `Connect AI account` / `Edit AI account` sheet of the Settings window. @public */
@Component({
  selector: 'symphony-ai-settings-editor-view',
  host: { class: 'block' },
  imports: [
    NextFrameRefreshDirective,
    TranslateDirective,
    AiAccountStatusPipe,
    AiRuntimeStatusPipe,
    AiValidationIssuesLabelPipe,
    ButtonComponent,
    ChoiceComponent,
    ChoiceGroupComponent,
    ConnectionIconPipe,
    DialogContentDirective,
    DialogFooterDirective,
    DialogHeaderComponent,
    DialogHeaderDirective,
    ExpanderComponent,
    MessageComponent,
    NgTemplateOutlet,
    PasswordBoxComponent,
    SelectComponent,
    SelectItemComponent,
    SettingsConditionalComponent,
    SettingsRowComponent,
    SkeletonComponent,
    TextBoxComponent,
    TextComponent,
    TypographyDirective,
  ],
  providers: [provideViewPresenter(AiAccountSettingsEditorViewPresenter)],
  templateUrl: './AiAccountSettingsEditorView.html',
  styleUrl: './AiAccountSettingsEditorView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AiAccountSettingsEditorView extends View<AiAccountSettingsEditorViewPresenter> {}
