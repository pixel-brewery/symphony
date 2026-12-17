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
import { PitfallIIViewPresenter } from '../view-presenters/PitfallIIViewPresenter';

// #endregion

/** Pitfall II expedition with Symphony menus; the presenter owns the game. @public */
@Component({
  selector: 'symphony-pitfall-ii-view',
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
    provideViewPresenter(PitfallIIViewPresenter),
    { provide: KBD_DEFAULT_PROPS, useValue: { value: [] } },
  ],
  templateUrl: './PitfallIIView.html',
  styleUrl: './PitfallIIView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PitfallIIView extends View<PitfallIIViewPresenter> {}
