// #region Imports

import { NgTemplateOutlet } from '@angular/common';
import { VIEW_PRESENTER, View } from '@pixel-brewery/presenter-angular';
import { ApplicationDatePipe as DatePipe } from '@symphony/frontend-intl';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  TranslateDirective,
  AvatarComponent,
  BadgeComponent,
  ButtonComponent,
  CardComponent,
  EmptyStateComponent,
  IconComponent,
  IconNameDirective,
  ListComponent,
  ListItemComponent,
  SkeletonComponent,
  SplitComponent,
  TextBoxComponent,
  TextComponent,
  TypographyDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import { PaneSizeDirective, WindowToolbarDirective } from '@symphony/frontend-core';
import { RelativeTimePipe } from '@symphony/frontend-ui';
import { InboxAcceptOptionPipe } from '../pipes/InboxAcceptOptionPipe';
import { InboxEntryIconPipe } from '../pipes/InboxEntryIconPipe';
import { InboxEntrySubtitlePipe } from '../pipes/InboxEntrySubtitlePipe';
import { InboxEntryTitlePipe } from '../pipes/InboxEntryTitlePipe';
import { InboxEntryVariantPipe } from '../pipes/InboxEntryVariantPipe';
import { InboxViewPresenter } from '../view-presenters/InboxViewPresenter';

// #endregion

/**
 * The Inbox: decisions and updates for the active workspace, with a detail pane that shows the
 * delivery stages and how a decision can continue.
 *
 * @public
 */
@Component({
  selector: 'symphony-inbox-view',
  host: { class: 'flex min-h-0 min-w-0 flex-1' },
  imports: [
    TranslateDirective,
    AvatarComponent,
    BadgeComponent,
    ButtonComponent,
    CardComponent,
    DatePipe,
    EmptyStateComponent,
    FormsModule,
    IconComponent,
    IconNameDirective,
    InboxAcceptOptionPipe,
    InboxEntryIconPipe,
    InboxEntrySubtitlePipe,
    InboxEntryTitlePipe,
    InboxEntryVariantPipe,
    ListComponent,
    ListItemComponent,
    NgTemplateOutlet,
    PaneSizeDirective,
    RelativeTimePipe,
    SkeletonComponent,
    SplitComponent,
    TextBoxComponent,
    TextComponent,
    TypographyDirective,
    WindowToolbarDirective,
  ],
  providers: [InboxViewPresenter, { provide: VIEW_PRESENTER, useExisting: InboxViewPresenter }],
  templateUrl: './InboxView.html',
  styleUrl: './InboxView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InboxView extends View<InboxViewPresenter> {}
