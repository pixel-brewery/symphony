// #region Imports

import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { View, VIEW_PRESENTER } from '@pixel-brewery/presenter-angular';
import {
  TranslateDirective,
  AppComponent,
  ButtonComponent,
  IconNameDirective,
  SearchBoxComponent,
  SplitComponent,
  TextComponent,
  TooltipDirective,
  TypographyDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import { PaneSizeDirective } from '@symphony/frontend-core';
import { CommandPaletteView } from '@symphony/frontend-search/views';
import { PresenterViewPresenter } from '../view-presenters/PresenterViewPresenter';
import { WindowSidebarView } from './WindowSidebarView';
import { WindowStatusBarView } from './WindowStatusBarView';

// #endregion

/**
 * The main window: source-list sidebar, unified toolbar, routed screen and status bar.
 *
 * @public
 */
@Component({
  selector: 'symphony-presenter-view',
  host: {
    class: 'block',
    '(window:keydown)': 'presenter.shortcutCommand.execute($event)',
  },
  imports: [
    TranslateDirective,
    AppComponent,
    ButtonComponent,
    IconNameDirective,
    CommandPaletteView,
    NgTemplateOutlet,
    PaneSizeDirective,
    RouterOutlet,
    SearchBoxComponent,
    SplitComponent,
    TextComponent,
    TooltipDirective,
    TypographyDirective,
    WindowSidebarView,
    WindowStatusBarView,
  ],
  providers: [
    PresenterViewPresenter,
    { provide: VIEW_PRESENTER, useExisting: PresenterViewPresenter },
  ],
  templateUrl: './PresenterView.html',
  styleUrl: './PresenterView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PresenterView extends View<PresenterViewPresenter> {}
