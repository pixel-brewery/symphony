// #region Imports

import { provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  TranslateDirective,
  AvatarComponent,
  ButtonComponent,
} from '@pixel-brewery/mosaik-elements-angular';
import { SettingsGroupComponent, SettingsRowComponent } from '@symphony/frontend-setting';
import { WorkConnectionsSettingsViewPresenter } from './WorkConnectionsSettingsViewPresenter';
// #endregion
/** Contents-only feature contribution to the existing Services card. @public */
@Component({
  selector: 'symphony-work-boards-settings-view',
  host: { class: 'contents' },
  imports: [
    TranslateDirective,
    AvatarComponent,
    ButtonComponent,
    SettingsGroupComponent,
    SettingsRowComponent,
  ],
  providers: [provideViewPresenter(WorkConnectionsSettingsViewPresenter)],
  templateUrl: './WorkBoardsSettingsView.html',
  styleUrl: './WorkBoardsSettingsView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkBoardsSettingsView extends View<WorkConnectionsSettingsViewPresenter> {}
