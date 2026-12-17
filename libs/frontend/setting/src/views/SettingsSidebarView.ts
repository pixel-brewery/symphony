// #region Imports

import { provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  TranslateDirective,
  AvatarComponent,
  ButtonComponent,
  IconNameDirective,
  SearchBoxComponent,
  TextComponent,
  TypographyDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import { WorkspaceAvatarSourcePipe } from '@symphony/frontend-ui';
import { SettingsSectionIconPipe } from '../pipes/SettingsSectionIconPipe';
import { SettingsSidebarViewPresenter } from '../view-presenters/SettingsSidebarViewPresenter';

// #endregion

/**
 * The Settings window's source list: `Search settings`, `Workspaces` with each workspace and the
 * nested sections of the open one, and the Symphony-wide sections.
 *
 * @public
 */
@Component({
  selector: 'symphony-settings-sidebar-view',
  host: { class: 'block' },
  imports: [
    TranslateDirective,
    AsyncPipe,
    AvatarComponent,
    ButtonComponent,
    IconNameDirective,
    SearchBoxComponent,
    SettingsSectionIconPipe,
    TextComponent,
    TypographyDirective,
    WorkspaceAvatarSourcePipe,
  ],
  providers: [provideViewPresenter(SettingsSidebarViewPresenter)],
  templateUrl: './SettingsSidebarView.html',
  styleUrl: './SettingsSidebarView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsSidebarView extends View<SettingsSidebarViewPresenter> {}
