// #region Imports

import { AsyncPipe } from '@angular/common';
import { View, provideViewPresenter } from '@pixel-brewery/presenter-angular';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  TranslateDirective,
  AvatarComponent,
  ButtonComponent,
  DialogContentDirective,
  DialogFooterDirective,
  DialogHeaderComponent,
  DialogHeaderDirective,
  IconNameDirective,
  MessageComponent,
  SkeletonComponent,
  TextBoxComponent,
  TextComponent,
  ToggleSwitchComponent,
  TypographyDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import { SettingsRowComponent } from '@symphony/frontend-setting';
import { WorkspaceAvatarSourcePipe } from '@symphony/frontend-ui';
import { WorkspaceSettingsEditorViewPresenter } from './WorkspaceSettingsEditorViewPresenter';
import { NextFrameRefreshDirective } from '@symphony/frontend-core';

// #endregion

/**
 * Workspace-owned `Add workspace` / `Edit workspace` sheet.
 *
 * @public
 */
@Component({
  selector: 'symphony-workspace-settings-editor-view',
  host: { class: 'block' },
  imports: [
    NextFrameRefreshDirective,
    TranslateDirective,
    AsyncPipe,
    AvatarComponent,
    ButtonComponent,
    DialogContentDirective,
    DialogFooterDirective,
    DialogHeaderComponent,
    DialogHeaderDirective,
    IconNameDirective,
    MessageComponent,
    SettingsRowComponent,
    SkeletonComponent,
    TextBoxComponent,
    TextComponent,
    ToggleSwitchComponent,
    TypographyDirective,
    WorkspaceAvatarSourcePipe,
  ],
  providers: [provideViewPresenter(WorkspaceSettingsEditorViewPresenter)],
  templateUrl: './WorkspaceSettingsEditorView.html',
  styleUrl: './WorkspaceSettingsEditorView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkspaceSettingsEditorView extends View<WorkspaceSettingsEditorViewPresenter> {}
