// #region Imports

import { provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  TranslateDirective,
  ButtonComponent,
  MessageComponent,
  NumberBoxComponent,
  ToggleSwitchComponent,
} from '@pixel-brewery/mosaik-elements-angular';
import {
  SettingsConditionalComponent,
  SettingsGroupComponent,
  SettingsRowComponent,
} from '@symphony/frontend-setting';
import { StorageBreakdownComponent } from '@symphony/frontend-ui';
import { WorkspaceSettingsViewPresenter } from './WorkspaceSettingsViewPresenter';

// #endregion

/**
 * A workspace's `Administration` section: its own storage bar and limit, delivery grouping, and
 * the edit, scope, export and delete actions.
 *
 * @public
 */
@Component({
  selector: 'symphony-workspace-administration-card',
  host: { class: 'block' },
  imports: [
    TranslateDirective,
    ButtonComponent,
    MessageComponent,
    NumberBoxComponent,
    SettingsConditionalComponent,
    SettingsGroupComponent,
    SettingsRowComponent,
    StorageBreakdownComponent,
    ToggleSwitchComponent,
  ],
  providers: [provideViewPresenter(WorkspaceSettingsViewPresenter)],
  templateUrl: './WorkspaceAdministrationCardView.html',
  styleUrl: './WorkspaceAdministrationCardView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkspaceAdministrationCardView extends View<WorkspaceSettingsViewPresenter> {}
