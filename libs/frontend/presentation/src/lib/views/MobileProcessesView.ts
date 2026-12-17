// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { VIEW_PRESENTER, View } from '@pixel-brewery/presenter-angular';
import {
  TranslateDirective,
  ButtonComponent,
  CardComponent,
  CardContentComponent,
  CardHeaderComponent,
  EmptyStateComponent,
  PageComponent,
  PageContentComponent,
  PageHeaderComponent,
  ProgressRingComponent,
} from '@pixel-brewery/mosaik-elements-angular';
import { MobileProcessesViewPresenter } from '../view-presenters/MobileProcessesViewPresenter';

// #endregion

@Component({
  selector: 'symphony-mobile-processes-view',
  host: { class: 'block' },
  imports: [
    TranslateDirective,
    ButtonComponent,
    CardComponent,
    CardContentComponent,
    CardHeaderComponent,
    EmptyStateComponent,
    PageComponent,
    PageContentComponent,
    PageHeaderComponent,
    ProgressRingComponent,
  ],
  providers: [
    MobileProcessesViewPresenter,
    { provide: VIEW_PRESENTER, useExisting: MobileProcessesViewPresenter },
  ],
  templateUrl: './MobileProcessesView.html',
  styleUrl: './MobileProcessesView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MobileProcessesView extends View<MobileProcessesViewPresenter> {}
