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
  selector: 'symphony-ai-account-settings-view',
  host: { class: 'contents' },
  imports: [
    TranslateDirective,
    AvatarComponent,
    ButtonComponent,
    ConnectionIconPipe,
    SettingsRowComponent,
  ],
  providers: [provideViewPresenter(AiConnectionsSettingsViewPresenter)],
  templateUrl: './AiAccountSettingsView.html',
  styleUrl: './AiAccountSettingsView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AiAccountSettingsView extends View<AiConnectionsSettingsViewPresenter> {}
