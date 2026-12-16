// #region Imports

import { provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { AsyncPipe, NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  TranslateDirective,
  AvatarComponent,
  BadgeComponent,
  ButtonComponent,
  IconNameDirective,
  DividerComponent,
  DropDownButtonComponent,
  MenuComponent,
  MenuItemComponent,
  SplitComponent,
  TextComponent,
  TooltipDirective,
  TypographyDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import { PaneSizeDirective } from '@symphony/frontend-core';
import { WorkspaceAvatarSourcePipe } from '@symphony/frontend-ui';
import { RunPanelView } from './RunPanelView';
import { WindowSidebarViewPresenter } from '../view-presenters/WindowSidebarViewPresenter';

// #endregion

/**
 * The main window's source list: workspace switcher, grouped destinations with their counts, the
 * run panel and `Settings`.
 *
 * @public
 */
@Component({
  selector: 'symphony-window-sidebar',
  host: { class: 'block' },
  imports: [
    TranslateDirective,
    AsyncPipe,
    AvatarComponent,
    BadgeComponent,
    ButtonComponent,
    IconNameDirective,
    DividerComponent,
    DropDownButtonComponent,
    MenuComponent,
    MenuItemComponent,
    NgTemplateOutlet,
    PaneSizeDirective,
    RouterLink,
    RouterLinkActive,
    RunPanelView,
    SplitComponent,
    TextComponent,
    TooltipDirective,
    TypographyDirective,
    WorkspaceAvatarSourcePipe,
  ],
  providers: [provideViewPresenter(WindowSidebarViewPresenter)],
  templateUrl: './WindowSidebarView.html',
  styleUrl: './WindowSidebarView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WindowSidebarView extends View<WindowSidebarViewPresenter> {}
