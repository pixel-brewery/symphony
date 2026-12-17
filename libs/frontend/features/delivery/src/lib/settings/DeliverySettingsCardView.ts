// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { View, provideViewPresenter } from '@pixel-brewery/presenter-angular';
import {
  TranslateDirective,
  AvatarComponent,
  BadgeComponent,
  ButtonComponent,
  SelectComponent,
  SelectItemComponent,
  TextComponent,
  TypographyDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import {
  SettingsConditionalComponent,
  SettingsGroupComponent,
  SettingsRowComponent,
} from '@symphony/frontend-setting';
import { DeliverySettingsViewPresenter } from './DeliverySettingsViewPresenter';
import { NextFrameRefreshDirective } from '@symphony/frontend-core';

// #endregion

/** The workspace's `Repositories` and `Delivery destinations` sections. @public */
@Component({
  selector: 'symphony-delivery-settings-card-view',
  host: { class: 'block' },
  imports: [
    NextFrameRefreshDirective,
    TranslateDirective,
    AvatarComponent,
    BadgeComponent,
    ButtonComponent,
    SelectComponent,
    SelectItemComponent,
    SettingsConditionalComponent,
    SettingsGroupComponent,
    SettingsRowComponent,
    TextComponent,
    TypographyDirective,
  ],
  providers: [provideViewPresenter(DeliverySettingsViewPresenter)],
  templateUrl: './DeliverySettingsCardView.html',
  styleUrl: './DeliverySettingsCardView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeliverySettingsCardView extends View<DeliverySettingsViewPresenter> {}
