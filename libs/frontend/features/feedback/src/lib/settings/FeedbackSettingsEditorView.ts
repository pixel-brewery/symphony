// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { View, provideViewPresenter } from '@pixel-brewery/presenter-angular';
import {
  TranslateDirective,
  ButtonComponent,
  DialogContentDirective,
  DialogFooterDirective,
  DialogHeaderComponent,
  DialogHeaderDirective,
  MessageComponent,
  SelectComponent,
  SelectItemComponent,
  SkeletonComponent,
  TextBoxComponent,
  TextComponent,
  ToggleSwitchComponent,
  TypographyDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import { SettingsConditionalComponent, SettingsRowComponent } from '@symphony/frontend-setting';
import { FeedbackSettingsEditorViewPresenter } from './FeedbackSettingsEditorViewPresenter';
import { TeamsFeedbackValidationIssuesLabelPipe } from './TeamsFeedbackValidationIssuesLabelPipe';
import { NextFrameRefreshDirective } from '@symphony/frontend-core';

// #endregion

/** The Microsoft Teams feedback intake sheet of the Settings window. @public */
@Component({
  selector: 'symphony-feedback-settings-editor-view',
  host: { class: 'block' },
  imports: [
    NextFrameRefreshDirective,
    TranslateDirective,
    ButtonComponent,
    DialogContentDirective,
    DialogFooterDirective,
    DialogHeaderComponent,
    DialogHeaderDirective,
    MessageComponent,
    SelectComponent,
    SelectItemComponent,
    SettingsConditionalComponent,
    SettingsRowComponent,
    SkeletonComponent,
    TeamsFeedbackValidationIssuesLabelPipe,
    TextBoxComponent,
    TextComponent,
    ToggleSwitchComponent,
    TypographyDirective,
  ],
  providers: [provideViewPresenter(FeedbackSettingsEditorViewPresenter)],
  templateUrl: './FeedbackSettingsEditorView.html',
  styleUrl: './FeedbackSettingsEditorView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FeedbackSettingsEditorView extends View<FeedbackSettingsEditorViewPresenter> {}
