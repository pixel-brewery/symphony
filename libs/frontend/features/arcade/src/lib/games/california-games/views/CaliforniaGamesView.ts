// #region Imports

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
import { CaliforniaGamesViewPresenter } from '../view-presenters/CaliforniaGamesViewPresenter';

// #endregion

/** The California Games cartridge with Symphony menus; the presenter owns the game. @public */
@Component({
  selector: 'symphony-california-games-view',
  host: { class: 'flex h-full min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden' },
  imports: [
    TranslateDirective,
    ArcadeCanvasDirective,
    ButtonComponent,
    CardActionsComponent,
    CardComponent,
    CardContentComponent,
    CardHeaderComponent,
    KbdComponent,
    PageComponent,
    PageContentComponent,
    PageHeaderComponent,
    CommandDirective,
    TextComponent,
    TypographyDirective,
  ],
  providers: [
    provideViewPresenter(CaliforniaGamesViewPresenter),
    { provide: KBD_DEFAULT_PROPS, useValue: { value: [] } },
  ],
  templateUrl: './CaliforniaGamesView.html',
  styleUrl: './CaliforniaGamesView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CaliforniaGamesView extends View<CaliforniaGamesViewPresenter> {}
