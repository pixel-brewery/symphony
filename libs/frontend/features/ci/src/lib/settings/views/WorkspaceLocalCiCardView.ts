// #region Imports

import { provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NextFrameRefreshDirective } from '@symphony/frontend-core';
import {
  TranslateDirective,
  AvatarComponent,
  ButtonComponent,
  MessageComponent,
  SelectComponent,
  SelectItemComponent,
  TextBoxComponent,
  TextComponent,
  ToggleSwitchComponent,
  TypographyDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import {
  SettingsConditionalComponent,
  SettingsGroupComponent,
  SettingsRowComponent,
} from '@symphony/frontend-setting';
import { WorkspaceLocalCiCardViewPresenter } from '../WorkspaceLocalCiCardViewPresenter';

// #endregion

/**
 * Local GitHub Actions of one workspace: whether it runs workflows locally, the guest image it
 * reproduces, and what its repositories provision inside that guest. Every control applies as soon
 * as it changes; setup scripts when their editor loses focus. The machine specification these boot
 * is host-owned and configured once for this Mac.
 *
 * @public
 */
@Component({
  selector: 'symphony-workspace-local-ci-card',
  host: { class: 'block' },
  imports: [
    NextFrameRefreshDirective,
    TranslateDirective,
    AvatarComponent,
    ButtonComponent,
    MessageComponent,
    SelectComponent,
    SelectItemComponent,
    SettingsConditionalComponent,
    SettingsGroupComponent,
    SettingsRowComponent,
    TextBoxComponent,
    TextComponent,
    ToggleSwitchComponent,
    TypographyDirective,
  ],
  providers: [provideViewPresenter(WorkspaceLocalCiCardViewPresenter)],
  templateUrl: './WorkspaceLocalCiCardView.html',
  styleUrl: './WorkspaceLocalCiCardView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkspaceLocalCiCardView extends View<WorkspaceLocalCiCardViewPresenter> {}
