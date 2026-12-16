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
import { AiConnectionsSettingsViewPresenter } from './AiConnectionsSettingsViewPresenter';
// #endregion
/** Contents-only feature contribution to the existing Services card. @public */
@Component({
  selector: 'symphony-ai-available-connections-view',
  host: { class: 'flex min-w-0 flex-col' },
  imports: [
    TranslateDirective,
    AvatarComponent,
    ButtonComponent,
    ConnectionIconPipe,
    SettingsRowComponent,
  ],
  providers: [provideViewPresenter(AiConnectionsSettingsViewPresenter)],
  templateUrl: './AiAvailableConnectionsView.html',
  styleUrl: './AiAvailableConnectionsView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AiAvailableConnectionsView extends View<AiConnectionsSettingsViewPresenter> {}
