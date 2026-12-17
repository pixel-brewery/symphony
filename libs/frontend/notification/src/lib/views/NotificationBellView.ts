// #region Imports

import { provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { CdkTrapFocus } from '@angular/cdk/a11y';
import { CdkConnectedOverlay, CdkOverlayOrigin } from '@angular/cdk/overlay';
import { ApplicationDatePipe as DatePipe } from '@symphony/frontend-intl';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  TranslateDirective,
  BadgeComponent,
  ButtonComponent,
  DotComponent,
  EmptyStateComponent,
  IconComponent,
  IconNameDirective,
  TextComponent,
  TooltipDirective,
  TypographyDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import { NotificationActionAppearancePipe } from '../pipes/NotificationActionAppearancePipe';
import { NotificationIconPipe } from '../pipes/NotificationIconPipe';
import { NotificationScopeListPipe } from '../pipes/NotificationScopeListPipe';
import { NotificationBellViewPresenter } from '../view-presenters/NotificationBellViewPresenter';

// #endregion

/**
 * The status bar's notification bell: the count of what needs attention, and the notification
 * centre that opens upwards from it over the current view.
 *
 * @public
 */
@Component({
  selector: 'symphony-notification-bell',
  host: { class: 'block' },
  imports: [
    TranslateDirective,
    BadgeComponent,
    ButtonComponent,
    CdkConnectedOverlay,
    CdkOverlayOrigin,
    CdkTrapFocus,
    DatePipe,
    DotComponent,
    EmptyStateComponent,
    IconComponent,
    IconNameDirective,
    NotificationActionAppearancePipe,
    NotificationIconPipe,
    NotificationScopeListPipe,
    TextComponent,
    TooltipDirective,
    TypographyDirective,
  ],
  providers: [provideViewPresenter(NotificationBellViewPresenter)],
  templateUrl: './NotificationBellView.html',
  styleUrl: './NotificationBellView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationBellView extends View<NotificationBellViewPresenter> {}
