// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { View, provideViewPresenter } from '@pixel-brewery/presenter-angular';
import { TeamSettingsEditorViewPresenter } from './TeamSettingsEditorViewPresenter';
import {
  AgentFigureComponent,
  AiAccountStatusPipe,
  AiValidationIssuesLabelPipe,
  ConnectionIconPipe,
  DeliveryFlowStepPipe,
  SelectionAppearancePipe,
  SkillFlowRoleLabelPipe,
} from '@symphony/frontend-ui';
import {
  TranslateDirective,
  AvatarComponent,
  ButtonComponent,
  CardComponent,
  CheckboxComponent,
  ChipComponent,
  ChoiceComponent,
  ChoiceGroupComponent,
  DialogContentDirective,
  DialogFooterDirective,
  DialogHeaderComponent,
  DialogHeaderDirective,
  DismissComponent,
  DividerComponent,
  ExpanderComponent,
  IconComponent,
  IconNameDirective,
  MessageComponent,
  NumberBoxComponent,
  SelectComponent,
  SelectItemComponent,
  TextBoxComponent,
  TextComponent,
  ToggleSwitchComponent,
  TypographyDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import { SettingNamePipe } from '../pipes/SettingNamePipe';
import { NextFrameRefreshDirective } from '@symphony/frontend-core';

// #endregion

/**
 * The agent sheet of the Settings window (`Edit AI agent` / `Add AI agent`).
 *
 * @public
 */
@Component({
  selector: 'symphony-team-settings-editor-view',
  host: { class: 'block' },
  imports: [
    NextFrameRefreshDirective,
    TranslateDirective,
    AgentFigureComponent,
    AiAccountStatusPipe,
    AiValidationIssuesLabelPipe,
    AvatarComponent,
    ButtonComponent,
    CardComponent,
    CheckboxComponent,
    ChipComponent,
    ChoiceComponent,
    ChoiceGroupComponent,
    ConnectionIconPipe,
    DeliveryFlowStepPipe,
    DialogContentDirective,
    DialogFooterDirective,
    DialogHeaderComponent,
    DialogHeaderDirective,
    DismissComponent,
    DividerComponent,
    ExpanderComponent,
    IconComponent,
    IconNameDirective,
    MessageComponent,
    NumberBoxComponent,
    SelectComponent,
    SelectItemComponent,
    SelectionAppearancePipe,
    SettingNamePipe,
    SkillFlowRoleLabelPipe,
    TextBoxComponent,
    TextComponent,
    ToggleSwitchComponent,
    TypographyDirective,
  ],
  providers: [provideViewPresenter(TeamSettingsEditorViewPresenter)],
  templateUrl: './TeamSettingsEditorView.html',
  styleUrl: './TeamSettingsEditorView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeamSettingsEditorView extends View<TeamSettingsEditorViewPresenter> {}
