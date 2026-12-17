// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { View, provideViewPresenter } from '@pixel-brewery/presenter-angular';
import {
  TranslateDirective,
  BannerComponent,
  BannerHeaderComponent,
  BannerSubHeaderComponent,
  ButtonComponent,
  CellComponent,
  CellGroupComponent,
  DismissComponent,
  DividerComponent,
  DrawerContentDirective,
  DrawerHeaderComponent,
  DrawerHeaderDirective,
  TextComponent,
} from '@pixel-brewery/mosaik-elements-angular';
import { DeliveryGroupDrawerViewPresenter } from '../../view-presenters/DeliveryGroupDrawerViewPresenter';

// #endregion

@Component({
  selector: 'symphony-delivery-group-drawer-view',
  host: { class: 'block' },
  imports: [
    TranslateDirective,
    BannerComponent,
    BannerHeaderComponent,
    BannerSubHeaderComponent,
    ButtonComponent,
    CellComponent,
    CellGroupComponent,
    DismissComponent,
    DividerComponent,
    DrawerContentDirective,
    DrawerHeaderComponent,
    DrawerHeaderDirective,
    TextComponent,
  ],
  providers: [provideViewPresenter(DeliveryGroupDrawerViewPresenter)],
  templateUrl: './DeliveryGroupDrawerView.html',
  styleUrl: './DeliveryGroupDrawerView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeliveryGroupDrawerView extends View<DeliveryGroupDrawerViewPresenter> {}
