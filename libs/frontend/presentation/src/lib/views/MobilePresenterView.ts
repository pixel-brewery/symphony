// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { VIEW_PRESENTER, View } from '@pixel-brewery/presenter-angular';
import { RouterOutlet } from '@angular/router';
import {
  TranslateDirective,
  BusyStateComponent,
  ButtonComponent,
  ImageComponent,
  MessageComponent,
  TabStripComponent,
  TabStripItemComponent,
  TextComponent,
  TypographyDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import { MobilePresenterViewPresenter } from '../view-presenters/MobilePresenterViewPresenter';

// #endregion

@Component({
  selector: 'symphony-mobile-presenter-view',
  host: { class: 'block' },
  imports: [
    TranslateDirective,
    BusyStateComponent,
    ButtonComponent,
    ImageComponent,
    MessageComponent,
    RouterOutlet,
    TabStripComponent,
    TabStripItemComponent,
    TextComponent,
    TypographyDirective,
  ],
  providers: [
    MobilePresenterViewPresenter,
    { provide: VIEW_PRESENTER, useExisting: MobilePresenterViewPresenter },
  ],
  templateUrl: './MobilePresenterView.html',
  styleUrl: './MobilePresenterView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MobilePresenterView extends View<MobilePresenterViewPresenter> {}
