// #region Imports

import { LowerCasePipe } from '@angular/common';
import { CommandDirective, provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { ApplicationDecimalPipe as DecimalPipe } from '@symphony/frontend-intl';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  TranslateDirective,
  BadgeComponent,
  ButtonComponent,
  DividerComponent,
  IconComponent,
  IconNameDirective,
  ImageComponent,
  KbdComponent,
  ProgressBarComponent,
  ProgressRingComponent,
  SegmentComponent,
  SegmentItemComponent,
  TextComponent,
  ToggleSwitchComponent,
  TooltipDirective,
  TypographyDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import { NotificationIconPipe } from '@symphony/frontend-notification';
import { AgentAvatarSourcePipe, RelativeTimePipe } from '@symphony/frontend-ui';
import { UpdateActionLabelPipe } from '@symphony/frontend-update';
import { ContentHeightDirective } from '../directives/ContentHeightDirective';
import { AgentActivityIconPipe } from '../pipes/AgentActivityIconPipe';
import { AgentActivityLabelPipe } from '../pipes/AgentActivityLabelPipe';
import { AgentFinishedWorkLabelPipe } from '../pipes/AgentFinishedWorkLabelPipe';
import { AutonomyNextCycleLabelPipe } from '../pipes/AutonomyNextCycleLabelPipe';
import { RailRunStatePresentationPipe } from '../pipes/RailRunStatePresentationPipe';
import { MenuBarViewPresenter } from '../view-presenters/MenuBarViewPresenter';

// #endregion

/**
 * The menu-bar panel (tray): a 328 px window of its own with the runs, the execution slots, what
 * needs the user, autonomous work, the update and the application commands with their shortcuts.
 *
 * @public
 */
@Component({
  selector: 'symphony-menu-bar-view',
  host: {
    class: 'block',
    '(document:keydown)': 'presenter.shortcutCommand.execute($event)',
  },
  imports: [
    ContentHeightDirective,
    TranslateDirective,
    AgentActivityIconPipe,
    AgentActivityLabelPipe,
    AgentAvatarSourcePipe,
    AgentFinishedWorkLabelPipe,
    AutonomyNextCycleLabelPipe,
    BadgeComponent,
    ButtonComponent,
    CommandDirective,
    DecimalPipe,
    DividerComponent,
    IconComponent,
    IconNameDirective,
    ImageComponent,
    KbdComponent,
    LowerCasePipe,
    NotificationIconPipe,
    ProgressBarComponent,
    ProgressRingComponent,
    RailRunStatePresentationPipe,
    RelativeTimePipe,
    SegmentComponent,
    SegmentItemComponent,
    TextComponent,
    ToggleSwitchComponent,
    TooltipDirective,
    TypographyDirective,
    UpdateActionLabelPipe,
  ],
  providers: [provideViewPresenter(MenuBarViewPresenter)],
  templateUrl: './MenuBarView.html',
  styleUrl: './MenuBarView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MenuBarView extends View<MenuBarViewPresenter> {}
