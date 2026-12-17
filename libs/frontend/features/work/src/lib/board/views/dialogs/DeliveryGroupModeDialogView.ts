// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { View, provideViewPresenter } from '@pixel-brewery/presenter-angular';
import {
  TranslateDirective,
  ButtonComponent,
  DialogContentDirective,
  DialogFooterDirective,
  DialogHeaderComponent,
  DialogHeaderDirective,
  RadioComponent,
  RadioGroupComponent,
  TextComponent,
} from '@pixel-brewery/mosaik-elements-angular';
import { DeliveryGroupModeDialogViewPresenter } from '../../view-presenters/DeliveryGroupModeDialogViewPresenter';

// #endregion

@Component({
  selector: 'symphony-delivery-group-mode-dialog-view',
  imports: [
    TranslateDirective,
    ButtonComponent,
    DialogContentDirective,
    DialogFooterDirective,
    DialogHeaderComponent,
    DialogHeaderDirective,
    RadioComponent,
    RadioGroupComponent,
    TextComponent,
  ],
  providers: [provideViewPresenter(DeliveryGroupModeDialogViewPresenter)],
  templateUrl: './DeliveryGroupModeDialogView.html',
  styleUrl: './DeliveryGroupModeDialogView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeliveryGroupModeDialogView extends View<DeliveryGroupModeDialogViewPresenter> {}
