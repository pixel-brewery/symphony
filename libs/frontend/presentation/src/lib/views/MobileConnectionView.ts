// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { VIEW_PRESENTER, View } from '@pixel-brewery/presenter-angular';
import {
  TranslateDirective,
  ButtonComponent,
  CardComponent,
  CardContentComponent,
  CardHeaderComponent,
  HintComponent,
  PageComponent,
  PageContentComponent,
  PageHeaderComponent,
  SegmentComponent,
  SegmentItemComponent,
  SelectComponent,
  SelectItemComponent,
} from '@pixel-brewery/mosaik-elements-angular';
import { MobileConnectionViewPresenter } from '../view-presenters/MobileConnectionViewPresenter';

// #endregion

@Component({
  selector: 'symphony-mobile-connection-view',
  host: { class: 'block' },
  imports: [
    TranslateDirective,
    ButtonComponent,
    CardComponent,
    CardContentComponent,
    CardHeaderComponent,
    HintComponent,
    PageComponent,
    PageContentComponent,
    PageHeaderComponent,
    SegmentComponent,
    SegmentItemComponent,
    SelectComponent,
    SelectItemComponent,
  ],
  providers: [
    MobileConnectionViewPresenter,
    { provide: VIEW_PRESENTER, useExisting: MobileConnectionViewPresenter },
  ],
  templateUrl: './MobileConnectionView.html',
  styleUrl: './MobileConnectionView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MobileConnectionView extends View<MobileConnectionViewPresenter> {}
