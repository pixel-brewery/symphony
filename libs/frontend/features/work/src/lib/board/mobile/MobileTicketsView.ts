// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { VIEW_PRESENTER, View } from '@pixel-brewery/presenter-angular';
import { RouterLink } from '@angular/router';
import {
  TranslateDirective,
  ButtonComponent,
  PageComponent,
  PageContentComponent,
  PageHeaderComponent,
  PagePreContentComponent,
  SearchBoxComponent,
} from '@pixel-brewery/mosaik-elements-angular';
import { MobileTicketCardView } from './MobileTicketCardView';
import { MobileTicketsViewPresenter } from './MobileTicketsViewPresenter';

// #endregion

@Component({
  selector: 'symphony-mobile-tickets-view',
  host: { class: 'block' },
  imports: [
    TranslateDirective,
    ButtonComponent,
    MobileTicketCardView,
    PageComponent,
    PageContentComponent,
    PageHeaderComponent,
    PagePreContentComponent,
    SearchBoxComponent,
    RouterLink,
  ],
  providers: [
    MobileTicketsViewPresenter,
    { provide: VIEW_PRESENTER, useExisting: MobileTicketsViewPresenter },
  ],
  templateUrl: './MobileTicketsView.html',
  styleUrl: './MobileTicketsView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MobileTicketsView extends View<MobileTicketsViewPresenter> {}
