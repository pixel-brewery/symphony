// #region Imports

import { provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  TranslateDirective,
  AvatarComponent,
  ButtonComponent,
} from '@pixel-brewery/mosaik-elements-angular';
import { SettingsRowComponent } from '@symphony/frontend-setting';
import { WorkConnectionsSettingsViewPresenter } from './WorkConnectionsSettingsViewPresenter';
// #endregion
/** Contents-only feature contribution to the existing Services card. @public */
@Component({
  selector: 'symphony-work-available-connections-view',
  host: { class: 'block min-w-0' },
  imports: [TranslateDirective, AvatarComponent, ButtonComponent, SettingsRowComponent],
  providers: [provideViewPresenter(WorkConnectionsSettingsViewPresenter)],
  templateUrl: './WorkAvailableConnectionsView.html',
  styleUrl: './WorkAvailableConnectionsView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkAvailableConnectionsView extends View<WorkConnectionsSettingsViewPresenter> {}
