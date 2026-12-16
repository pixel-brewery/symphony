// #region Imports

import { ApplicationDatePipe as DatePipe } from '@symphony/frontend-intl';
import { VIEW_PRESENTER, View } from '@pixel-brewery/presenter-angular';
import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  TranslateDirective,
  BannerComponent,
  BannerHeaderComponent,
  BannerSubHeaderComponent,
  ButtonComponent,
  DropDownButtonComponent,
  EmptyStateComponent,
  FlowBoardColumnComponent,
  FlowBoardComponent,
  HintComponent,
  IconNameDirective,
  MenuComponent,
  MenuItemComponent,
  SkeletonComponent,
  TextComponent,
  TooltipDirective,
  TypographyDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import { WindowToolbarDirective } from '@symphony/frontend-core';
import { BooleanIconPipe } from '@symphony/frontend-ui';
import { BoardColumnEntryComponent } from '../components/BoardColumnEntryComponent';
import { BoardSourceSummaryPipe } from '../pipes/BoardSourceSummaryPipe';
import { WorkspaceSelectionSummaryPipe } from '../pipes/WorkspaceSelectionSummaryPipe';
import { BoardViewPresenter } from '../view-presenters/BoardViewPresenter';

// #endregion

@Component({
  selector: 'symphony-board-view',
  host: { class: 'flex min-h-0 min-w-0 flex-1 flex-col' },
  imports: [
    TranslateDirective,
    BannerComponent,
    BannerHeaderComponent,
    BannerSubHeaderComponent,
    BoardColumnEntryComponent,
    BoardSourceSummaryPipe,
    BooleanIconPipe,
    ButtonComponent,
    DatePipe,
    DropDownButtonComponent,
    EmptyStateComponent,
    FlowBoardColumnComponent,
    FlowBoardComponent,
    HintComponent,
    IconNameDirective,
    MenuComponent,
    MenuItemComponent,
    NgTemplateOutlet,
    SkeletonComponent,
    TextComponent,
    TooltipDirective,
    TypographyDirective,
    WindowToolbarDirective,
    WorkspaceSelectionSummaryPipe,
  ],
  providers: [BoardViewPresenter, { provide: VIEW_PRESENTER, useExisting: BoardViewPresenter }],
  templateUrl: './BoardView.html',
  styleUrl: './BoardView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BoardView extends View<BoardViewPresenter> {}
