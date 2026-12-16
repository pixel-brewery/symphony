// #region Imports

import { ApplicationDecimalPipe as DecimalPipe } from '@symphony/frontend-intl';
import { CommandDirective, provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  TranslateDirective,
  ButtonComponent,
  CardActionsComponent,
  CardComponent,
  CardContentComponent,
  CardHeaderComponent,
  KBD_DEFAULT_PROPS,
  KbdComponent,
  PageComponent,
  PageContentComponent,
  PageHeaderComponent,
  TextComponent,
  TypographyDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import { ArcadeCanvasDirective } from '../../shared/browser/ArcadeCanvasDirective';
import { BreakoutViewPresenter } from '../view-presenters/BreakoutViewPresenter';

// #endregion

/** Full-area Breakout playfield with Symphony menus; the presenter owns the match. @public */
@Component({
  selector: 'symphony-breakout-view',
  standalone: true,
  host: { class: 'flex h-full min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden' },
  imports: [
    TranslateDirective,
    ArcadeCanvasDirective,
    ButtonComponent,
    CardActionsComponent,
    CardComponent,
    CardContentComponent,
    CardHeaderComponent,
    CommandDirective,
    DecimalPipe,
    KbdComponent,
    PageComponent,
    PageContentComponent,
    PageHeaderComponent,
    TextComponent,
    TypographyDirective,
  ],
  providers: [
    provideViewPresenter(BreakoutViewPresenter),
    { provide: KBD_DEFAULT_PROPS, useValue: { value: [] } },
  ],
  templateUrl: './BreakoutView.html',
  styleUrl: './BreakoutView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BreakoutView extends View<BreakoutViewPresenter> {}
