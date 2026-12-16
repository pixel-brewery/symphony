// #region Imports

import { provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  TranslateDirective,
  BadgeComponent,
  BannerComponent,
  ButtonComponent,
  ContextMenuComponent,
  ContextMenuContentDirective,
  ContextMenuTriggerDirective,
  EmptyStateComponent,
  IconNameDirective,
  MenuComponent,
  MenuItemComponent,
  ProgressRingComponent,
  SelectComponent,
  SelectItemComponent,
  TableBodyCellComponent,
  TableBodyComponent,
  TableBodyRowComponent,
  TableComponent,
  TableHeaderCellComponent,
  TableHeaderComponent,
  TableHeaderRowComponent,
  TextBoxComponent,
  TextComponent,
  TooltipDirective,
  TypographyDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import { ActionRunBadgePipe } from '../../pipes/ActionRunBadgePipe';
import { ActionRunDurationPipe } from '../../pipes/ActionRunDurationPipe';
import { ActionRunRevisionPipe } from '../../pipes/ActionRunRevisionPipe';
import { ActionRunnerLabelPipe } from '../../pipes/ActionRunnerLabelPipe';
import { ActionRunStartedPipe } from '../../pipes/ActionRunStartedPipe';
import { ActionsWorkflowViewPresenter } from '../view-presenters/ActionsWorkflowViewPresenter';

// #endregion

/**
 * Displays workflow dispatch, the run history and the selected failed run's diagnosis.
 *
 * @public
 */
@Component({
  selector: 'symphony-actions-workflow-view',
  host: { class: 'flex min-h-0 min-w-0 flex-1 flex-col gap-2.5 overflow-clip' },
  imports: [
    TranslateDirective,
    ActionRunBadgePipe,
    ActionRunDurationPipe,
    ActionRunRevisionPipe,
    ActionRunStartedPipe,
    ActionRunnerLabelPipe,
    BadgeComponent,
    BannerComponent,
    ButtonComponent,
    ContextMenuComponent,
    ContextMenuContentDirective,
    ContextMenuTriggerDirective,
    EmptyStateComponent,
    FormsModule,
    IconNameDirective,
    MenuComponent,
    MenuItemComponent,
    ProgressRingComponent,
    SelectComponent,
    SelectItemComponent,
    TableBodyCellComponent,
    TableBodyComponent,
    TableBodyRowComponent,
    TableComponent,
    TableHeaderCellComponent,
    TableHeaderComponent,
    TableHeaderRowComponent,
    TextBoxComponent,
    TextComponent,
    TooltipDirective,
    TypographyDirective,
  ],
  providers: [provideViewPresenter(ActionsWorkflowViewPresenter)],
  templateUrl: './ActionsWorkflowView.html',
  styleUrl: './ActionsWorkflowView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActionsWorkflowView extends View<ActionsWorkflowViewPresenter> {}
