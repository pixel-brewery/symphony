// #region Imports

import { provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  TranslateDirective,
  AvatarComponent,
  ButtonComponent,
} from '@pixel-brewery/mosaik-elements-angular';
import { SettingsGroupComponent, SettingsRowComponent } from '@symphony/frontend-setting';
import { FeedbackSettingsViewPresenter } from './FeedbackSettingsViewPresenter';

// #endregion

/** Contents-only contribution to the existing Connected services card. @public */
@Component({
  selector: 'symphony-feedback-settings-view',
  host: { class: 'contents' },
  imports: [
    TranslateDirective,
    AvatarComponent,
    ButtonComponent,
    SettingsGroupComponent,
    SettingsRowComponent,
  ],
  providers: [provideViewPresenter(FeedbackSettingsViewPresenter)],
  templateUrl: './FeedbackSettingsView.html',
  styleUrl: './FeedbackSettingsView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FeedbackSettingsView extends View<FeedbackSettingsViewPresenter> {}
