// #region Imports

import { provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { AsyncPipe, NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  TranslateDirective,
  AvatarComponent,
  ButtonComponent,
  DotComponent,
  IconNameDirective,
  TextComponent,
  TypographyDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import {
  SettingsConditionalComponent,
  SettingsGroupComponent,
  SettingsRowComponent,
} from '@symphony/frontend-setting';
import { StorageSizePipe, WorkspaceAvatarSourcePipe } from '@symphony/frontend-ui';
import { WorkspaceDirectoryViewPresenter } from './WorkspaceDirectoryViewPresenter';

// #endregion

/**
 * Settings `Workspaces`: every workspace with its summary, state and `Open`, plus
 * `Import workspace` and `Add workspace`; disabled workspaces sit in their own frame.
 *
 * @public
 */
@Component({
  selector: 'symphony-workspace-directory-card',
  host: { class: 'flex min-w-0 flex-col gap-3' },
  imports: [
    TranslateDirective,
    AsyncPipe,
    AvatarComponent,
    ButtonComponent,
    DotComponent,
    IconNameDirective,
    NgTemplateOutlet,
    SettingsConditionalComponent,
    SettingsGroupComponent,
    SettingsRowComponent,
    StorageSizePipe,
    TextComponent,
    TypographyDirective,
    WorkspaceAvatarSourcePipe,
  ],
  providers: [provideViewPresenter(WorkspaceDirectoryViewPresenter)],
  templateUrl: './WorkspaceDirectoryCardView.html',
  styleUrl: './WorkspaceDirectoryCardView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkspaceDirectoryCardView extends View<WorkspaceDirectoryViewPresenter> {}
