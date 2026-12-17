// #region Imports

import { provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  TranslateDirective,
  BadgeComponent,
  ButtonComponent,
  ContextMenuComponent,
  ContextMenuContentDirective,
  ContextMenuTriggerDirective,
  IconNameDirective,
  MenuComponent,
  MenuItemComponent,
  ProgressRingComponent,
  TableBodyCellComponent,
  TableBodyComponent,
  TableBodyRowComponent,
  TableComponent,
  TableHeaderCellComponent,
  TableHeaderComponent,
  TableHeaderRowComponent,
  TextComponent,
  TooltipDirective,
  TypographyDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import { RelativeTimePipe } from '@symphony/frontend-ui';
import { ActionRunBadgePipe } from '../../pipes/ActionRunBadgePipe';
import { ActionRunDurationPipe } from '../../pipes/ActionRunDurationPipe';
import { ActionRunRevisionPipe } from '../../pipes/ActionRunRevisionPipe';
import { ActionRunnerLabelPipe } from '../../pipes/ActionRunnerLabelPipe';
import { ActionRunStartedPipe } from '../../pipes/ActionRunStartedPipe';
import { ActionsAllRunsViewPresenter } from '../view-presenters/ActionsAllRunsViewPresenter';

// #endregion

/**
 * `All runs`: every running and queued run across the workflows with their controls, and the
 * finished runs of all workflows, newest first.
 *
 * @public
 */
@Component({
  selector: 'symphony-actions-all-runs-view',
  host: { class: 'flex min-h-0 min-w-0 flex-1 flex-col gap-2.5 overflow-clip' },
  imports: [
    TranslateDirective,
    ActionRunBadgePipe,
    ActionRunDurationPipe,
    ActionRunRevisionPipe,
    ActionRunStartedPipe,
    ActionRunnerLabelPipe,
    BadgeComponent,
    ButtonComponent,
    ContextMenuComponent,
    ContextMenuContentDirective,
    ContextMenuTriggerDirective,
    IconNameDirective,
    MenuComponent,
    MenuItemComponent,
    ProgressRingComponent,
    RelativeTimePipe,
    TableBodyCellComponent,
    TableBodyComponent,
    TableBodyRowComponent,
    TableComponent,
    TableHeaderCellComponent,
    TableHeaderComponent,
    TableHeaderRowComponent,
    TextComponent,
    TooltipDirective,
    TypographyDirective,
  ],
  providers: [provideViewPresenter(ActionsAllRunsViewPresenter)],
  templateUrl: './ActionsAllRunsView.html',
  styleUrl: './ActionsAllRunsView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActionsAllRunsView extends View<ActionsAllRunsViewPresenter> {}
