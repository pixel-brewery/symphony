// #region Imports

import { FormsModule } from '@angular/forms';
import { View, provideViewPresenter } from '@pixel-brewery/presenter-angular';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ActionStateLabelPipe } from '../../../pipes/ActionStateLabelPipe';
import {
  TranslateDirective,
  AnchorComponent,
  ButtonComponent,
  CardComponent,
  DisclosureComponent,
  DrawerContentDirective,
  DrawerHeaderComponent,
  DrawerHeaderDirective,
  EmptyStateComponent,
  HintComponent,
  IconNameDirective,
  ProgressRingComponent,
  SkeletonComponent,
  TextBoxComponent,
  TimelineComponent,
  TimelineContentComponent,
  TimelineItemComponent,
  TimelineMarkerComponent,
  ToolbarComponent,
  TooltipComponent,
} from '@pixel-brewery/mosaik-elements-angular';
import { ApplicationDatePipe as DatePipe } from '@symphony/frontend-intl';
import {
  CiJobGraphComponent,
  CiLogStatusIconPipe,
  CiLogStatusLabelPipe,
  CiLogStatusVariantPipe,
} from '@symphony/frontend-ui';
import { ActionDrawerViewPresenter } from '../../view-presenters/ActionDrawerViewPresenter';
import { ActionLogRevealDirective } from '../../directives/ActionLogRevealDirective';

// #endregion

@Component({
  selector: 'symphony-action-drawer-view',
  host: { class: 'block' },
  imports: [
    ActionLogRevealDirective,
    TranslateDirective,
    FormsModule,
    ActionStateLabelPipe,
    CiJobGraphComponent,
    AnchorComponent,
    ButtonComponent,
    CardComponent,
    CiLogStatusIconPipe,
    CiLogStatusLabelPipe,
    CiLogStatusVariantPipe,
    DatePipe,
    DisclosureComponent,
    DrawerContentDirective,
    DrawerHeaderComponent,
    DrawerHeaderDirective,
    EmptyStateComponent,
    HintComponent,
    IconNameDirective,
    ProgressRingComponent,
    SkeletonComponent,
    TextBoxComponent,
    TimelineComponent,
    TimelineContentComponent,
    TimelineItemComponent,
    TimelineMarkerComponent,
    ToolbarComponent,
    TooltipComponent,
  ],
  providers: [provideViewPresenter(ActionDrawerViewPresenter)],
  templateUrl: './ActionDrawerView.html',
  styleUrl: './ActionDrawerView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActionDrawerView extends View<ActionDrawerViewPresenter> {}
