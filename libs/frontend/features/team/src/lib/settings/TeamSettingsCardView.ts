// #region Imports

import { provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NextFrameRefreshDirective } from '@symphony/frontend-core';
import {
  TranslateDirective,
  AvatarComponent,
  ButtonComponent,
  CardComponent,
  ChipComponent,
  DividerComponent,
  DotComponent,
  ExpanderComponent,
  IconComponent,
  IconNameDirective,
  TextComponent,
  TooltipDirective,
  TypographyDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import { SettingsGroupComponent, SettingsRowComponent } from '@symphony/frontend-setting';
import {
  AgentFigureComponent,
  ConnectionIconPipe,
  ConnectionProviderLabelPipe,
  PositionAuthorityLabelPipe,
  RouteCostClassLabelPipe,
  RouteCostPolicyLabelPipe,
  RouteStrategyLabelPipe,
  SkillFlowRoleLabelPipe,
} from '@symphony/frontend-ui';
import { AgentAvailabilityLabelPipe } from '../pipes/AgentAvailabilityLabelPipe';
import { AgentAvailabilityVariantPipe } from '../pipes/AgentAvailabilityVariantPipe';
import { AgentBackupNamesPipe } from '../pipes/AgentBackupNamesPipe';
import { AgentModelLabelPipe } from '../pipes/AgentModelLabelPipe';
import { SettingNamePipe } from '../pipes/SettingNamePipe';
import { SkillFlowRoleLabelsPipe } from '../pipes/SkillFlowRoleLabelsPipe';
import { TeamSettingsViewPresenter } from './TeamSettingsViewPresenter';

// #endregion

/**
 * The `AI team` section of a workspace in the Settings window: the delivery flow with who does each
 * step, the agent cards and the technical AI setup.
 *
 * @public
 */
@Component({
  selector: 'symphony-team-settings-card',
  host: { class: 'block min-w-0' },
  imports: [
    NextFrameRefreshDirective,
    TranslateDirective,
    AgentAvailabilityLabelPipe,
    AgentAvailabilityVariantPipe,
    AgentBackupNamesPipe,
    AgentFigureComponent,
    AgentModelLabelPipe,
    AvatarComponent,
    ButtonComponent,
    CardComponent,
    ChipComponent,
    ConnectionIconPipe,
    ConnectionProviderLabelPipe,
    DividerComponent,
    DotComponent,
    ExpanderComponent,
    IconComponent,
    IconNameDirective,
    PositionAuthorityLabelPipe,
    RouteCostClassLabelPipe,
    RouteCostPolicyLabelPipe,
    RouteStrategyLabelPipe,
    SettingNamePipe,
    SettingsGroupComponent,
    SettingsRowComponent,
    SkillFlowRoleLabelPipe,
    SkillFlowRoleLabelsPipe,
    TextComponent,
    TooltipDirective,
    TypographyDirective,
  ],
  providers: [provideViewPresenter(TeamSettingsViewPresenter)],
  templateUrl: './TeamSettingsCardView.html',
  styleUrl: './TeamSettingsCardView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeamSettingsCardView extends View<TeamSettingsViewPresenter> {}
