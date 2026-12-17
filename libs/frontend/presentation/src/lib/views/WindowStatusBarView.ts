// #region Imports

import { provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import {
  ApplicationDatePipe as DatePipe,
  ApplicationDecimalPipe as DecimalPipe,
} from '@symphony/frontend-intl';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  TranslateDirective,
  ButtonComponent,
  IconNameDirective,
  IconComponent,
  ProgressRingComponent,
  TooltipDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import { NotificationBellView } from '@symphony/frontend-notification/views';
import { RelativeTimePipe } from '@symphony/frontend-ui';
import { WindowStatusBarViewPresenter } from '../view-presenters/WindowStatusBarViewPresenter';

// #endregion

/**
 * The 28px status bar along the bottom edge of the main window: the GitHub sync state, the
 * notification bell, the app version and the app-update button.
 *
 * @public
 */
@Component({
  selector: 'symphony-window-status-bar',
  host: { class: 'block' },
  imports: [
    TranslateDirective,
    ButtonComponent,
    IconNameDirective,
    DatePipe,
    DecimalPipe,
    IconComponent,
    NotificationBellView,
    ProgressRingComponent,
    RelativeTimePipe,
    TooltipDirective,
  ],
  providers: [provideViewPresenter(WindowStatusBarViewPresenter)],
  templateUrl: './WindowStatusBarView.html',
  styleUrl: './WindowStatusBarView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WindowStatusBarView extends View<WindowStatusBarViewPresenter> {}
