// #region Imports

import { ApplicationDecimalPipe as DecimalPipe } from '@symphony/frontend-intl';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommandDirective, provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import {
  TranslateDirective,
  ButtonComponent,
  CardActionsComponent,
  CardComponent,
  CardContentComponent,
  CardHeaderComponent,
  IconNameDirective,
  KBD_DEFAULT_PROPS,
  KbdComponent,
  PageComponent,
  PageContentComponent,
  PageHeaderComponent,
  TextComponent,
  TypographyDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import { ArcadeCanvasDirective } from '../../shared/browser/ArcadeCanvasDirective';
import { RiverRaidViewPresenter } from '../view-presenters/RiverRaidViewPresenter';

// #endregion

/** River Raid flight with Symphony menus; the presenter owns the game. @public */
@Component({
  selector: 'symphony-river-raid-view',
  host: { class: 'flex h-full min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden' },
  imports: [
    TranslateDirective,
    ArcadeCanvasDirective,
    ButtonComponent,
    CardActionsComponent,
    CardComponent,
    CardContentComponent,
    CardHeaderComponent,
    DecimalPipe,
    IconNameDirective,
    KbdComponent,
    PageComponent,
    PageContentComponent,
    PageHeaderComponent,
    CommandDirective,
    TextComponent,
    TypographyDirective,
  ],
  providers: [
    provideViewPresenter(RiverRaidViewPresenter),
    { provide: KBD_DEFAULT_PROPS, useValue: { value: [] } },
  ],
  templateUrl: './RiverRaidView.html',
  styleUrl: './RiverRaidView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RiverRaidView extends View<RiverRaidViewPresenter> {}
