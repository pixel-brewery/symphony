// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { VIEW_PRESENTER, View } from '@pixel-brewery/presenter-angular';
import {
  TranslateDirective,
  BannerComponent,
  BannerHeaderComponent,
  BannerSubHeaderComponent,
  BadgeComponent,
  ButtonComponent,
  CardComponent,
  CardContentComponent,
  CardHeaderComponent,
  CellComponent,
  CellGroupComponent,
  IconNameDirective,
  PageComponent,
  PageContentComponent,
  PageHeaderComponent,
  PromptBoxComponent,
  SelectComponent,
  SelectItemComponent,
  TextComponent,
} from '@pixel-brewery/mosaik-elements-angular';
import { AiDirective } from '@symphony/frontend-ui/mobile';
import { MobileTicketActionVariantPipe } from '../pipes/MobileTicketActionVariantPipe';
import { MobileTicketPromptLabelPipe } from '../pipes/MobileTicketPromptLabelPipe';
import { MobileTicketPromptPlaceholderPipe } from '../pipes/MobileTicketPromptPlaceholderPipe';
import { MobileTicketDetailViewPresenter } from './MobileTicketDetailViewPresenter';

// #endregion

@Component({
  selector: 'symphony-mobile-ticket-detail-view',
  host: { class: 'block' },
  imports: [
    TranslateDirective,
    BannerComponent,
    BannerHeaderComponent,
    BannerSubHeaderComponent,
    BadgeComponent,
    AiDirective,
    ButtonComponent,
    CardComponent,
    CardContentComponent,
    CardHeaderComponent,
    CellComponent,
    CellGroupComponent,
    IconNameDirective,
    MobileTicketActionVariantPipe,
    MobileTicketPromptLabelPipe,
    MobileTicketPromptPlaceholderPipe,
    PageComponent,
    PageContentComponent,
    PageHeaderComponent,
    PromptBoxComponent,
    SelectComponent,
    SelectItemComponent,
    TextComponent,
  ],
  providers: [
    MobileTicketDetailViewPresenter,
    { provide: VIEW_PRESENTER, useExisting: MobileTicketDetailViewPresenter },
  ],
  templateUrl: './MobileTicketDetailView.html',
  styleUrl: './MobileTicketDetailView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MobileTicketDetailView extends View<MobileTicketDetailViewPresenter> {}
