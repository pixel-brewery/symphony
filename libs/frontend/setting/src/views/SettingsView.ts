// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { VIEW_PRESENTER, View } from '@pixel-brewery/presenter-angular';
import {
  TranslateDirective,
  ViewSlotOutletComponent,
} from '@pixel-brewery/mosaik-elements-angular';
import { WindowSidebarDirective, WindowToolbarDirective } from '@symphony/frontend-core';
import { SettingsHostSession } from '../context/SettingsHostSession';
import { SettingsSelectionDirective } from '../context/SettingsSelectionDirective';
import { SettingsWorkspaceContextDirective } from '../context/SettingsWorkspaceContextDirective';
import { SettingsSearchIndex } from '../search/SettingsSearchIndex';
import { SettingsViewPresenter } from '../view-presenters/SettingsViewPresenter';
import { SettingsSearchView } from './SettingsSearchView';
import { SettingsSidebarView } from './SettingsSidebarView';
import { NextFrameRefreshDirective } from '@symphony/frontend-core';

// #endregion

/**
 * Settings inside the main window: it replaces the sidebar's destinations with the Settings
 * navigation, hands the section's name, description and actions to the window toolbar, and shows
 * the selected section's feature-contributed cards or the search results.
 *
 * @public
 */
@Component({
  selector: 'symphony-settings-view',
  host: { class: 'flex min-h-0 flex-1 flex-col' },
  imports: [
    NextFrameRefreshDirective,
    TranslateDirective,
    SettingsSearchView,
    SettingsSelectionDirective,
    SettingsSidebarView,
    SettingsWorkspaceContextDirective,
    ViewSlotOutletComponent,
    WindowSidebarDirective,
    WindowToolbarDirective,
  ],
  providers: [
    SettingsHostSession,
    SettingsSearchIndex,
    SettingsViewPresenter,
    { provide: VIEW_PRESENTER, useExisting: SettingsViewPresenter },
  ],
  templateUrl: './SettingsView.html',
  styleUrl: './SettingsView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsView extends View<SettingsViewPresenter> {}
