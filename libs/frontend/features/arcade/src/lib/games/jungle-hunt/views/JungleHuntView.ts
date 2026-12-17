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
import { JungleHuntViewPresenter } from '../view-presenters/JungleHuntViewPresenter';

// #endregion

/** The four-stage Jungle Hunt adventure with Symphony menus; the presenter owns the game. @public */
@Component({
  selector: 'symphony-jungle-hunt-view',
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
    provideViewPresenter(JungleHuntViewPresenter),
    { provide: KBD_DEFAULT_PROPS, useValue: { value: [] } },
  ],
  templateUrl: './JungleHuntView.html',
  styleUrl: './JungleHuntView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JungleHuntView extends View<JungleHuntViewPresenter> {}
