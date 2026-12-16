// #region Imports

import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  effect,
  inject,
} from '@angular/core';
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

// #endregion

/** The workspace's `Repositories` and `Delivery destinations` sections. @public */
@Component({
  selector: 'symphony-delivery-settings-card-view',
  host: { class: 'block' },
  imports: [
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
export class DeliverySettingsCardView extends View<DeliverySettingsViewPresenter> {
  // #region Fields
  private readonly _changeDetector = inject(ChangeDetectorRef);
  // #endregion
  // #region Ctor
  /** Preserves the original native card render scheduling when its projection changes. @public */
  public constructor() {
    super();
    effect(() => {
      this.presenter.workspace();
      this.presenter.workspaceRepositories();
      this.presenter.deliveryTargets();
      window.requestAnimationFrame(() => this._changeDetector.detectChanges());
    });
  }
  // #endregion
}
