// #region Imports

import { ApplicationDatePipe as DatePipe } from '@symphony/frontend-intl';
import { View, provideViewPresenter } from '@pixel-brewery/presenter-angular';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  TranslateDirective,
  ButtonComponent,
  DotComponent,
  IconNameDirective,
  MessageComponent,
  QRCodeComponent,
  SkeletonComponent,
  TextBoxComponent,
  TextComponent,
  ToggleSwitchComponent,
  TypographyDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import { SettingsGroupComponent, SettingsRowComponent } from '@symphony/frontend-setting';
import { MobileAccessStatusLabelPipe } from '../pipes/MobileAccessStatusLabelPipe';
import { MobileSettingsCardViewPresenter } from './MobileSettingsCardViewPresenter';

// #endregion

/**
 * Mobile access: local network access, pairing a phone and the paired phones.
 *
 * @public
 */
@Component({
  selector: 'symphony-mobile-settings-card',
  host: { class: 'contents' },
  imports: [
    TranslateDirective,
    ButtonComponent,
    DatePipe,
    DotComponent,
    IconNameDirective,
    MessageComponent,
    MobileAccessStatusLabelPipe,
    QRCodeComponent,
    SettingsGroupComponent,
    SettingsRowComponent,
    SkeletonComponent,
    TextBoxComponent,
    TextComponent,
    ToggleSwitchComponent,
    TypographyDirective,
  ],
  providers: [provideViewPresenter(MobileSettingsCardViewPresenter)],
  templateUrl: './MobileSettingsCardView.html',
  styleUrl: './MobileSettingsCardView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MobileSettingsCardView extends View<MobileSettingsCardViewPresenter> {}
