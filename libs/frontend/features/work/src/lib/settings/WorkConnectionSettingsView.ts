// #region Imports

import { provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  TranslateDirective,
  AvatarComponent,
  ButtonComponent,
} from '@pixel-brewery/mosaik-elements-angular';
import { SettingsRowComponent } from '@symphony/frontend-setting';
import { ConnectionIconPipe } from '@symphony/frontend-ui';
import { WorkConnectionsSettingsViewPresenter } from './WorkConnectionsSettingsViewPresenter';
// #endregion
/** Contents-only feature contribution to the existing Services card. @public */
@Component({
  selector: 'symphony-work-connection-settings-view',
  host: { class: 'contents' },
  imports: [
    TranslateDirective,
    AvatarComponent,
    ButtonComponent,
    ConnectionIconPipe,
    SettingsRowComponent,
  ],
  providers: [provideViewPresenter(WorkConnectionsSettingsViewPresenter)],
  templateUrl: './WorkConnectionSettingsView.html',
  styleUrl: './WorkConnectionSettingsView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkConnectionSettingsView extends View<WorkConnectionsSettingsViewPresenter> {}
