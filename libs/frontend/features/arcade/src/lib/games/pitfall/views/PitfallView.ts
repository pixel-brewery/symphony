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
import { PitfallViewPresenter } from '../view-presenters/PitfallViewPresenter';

// #endregion

/** The Pitfall! expedition with Symphony menus; the presenter owns the game. @public */
@Component({
  selector: 'symphony-pitfall-view',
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
    provideViewPresenter(PitfallViewPresenter),
    { provide: KBD_DEFAULT_PROPS, useValue: { value: [] } },
  ],
  templateUrl: './PitfallView.html',
  styleUrl: './PitfallView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PitfallView extends View<PitfallViewPresenter> {}
