// #region Imports

import { AsyncPipe } from '@angular/common';
import { View, provideViewPresenter } from '@pixel-brewery/presenter-angular';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  TranslateDirective,
  AvatarComponent,
  ButtonComponent,
  ColorPickerComponent,
  ColorSwatchComponent,
  DialogContentDirective,
  DialogFooterDirective,
  DialogHeaderComponent,
  DialogHeaderDirective,
  EmojiComponent,
  FormFieldComponent,
  IconNameDirective,
  MessageComponent,
  SearchBoxComponent,
  SegmentComponent,
  SegmentItemComponent,
  TextBoxComponent,
  TextComponent,
  ToggleButtonComponent,
} from '@pixel-brewery/mosaik-elements-angular';
import { WorkspaceAvatarSourcePipe } from '@symphony/frontend-ui';
import { WorkspaceAvatarDialogViewPresenter } from './WorkspaceAvatarDialogViewPresenter';
import { WorkspaceAvatarIconsPipe } from './WorkspaceAvatarIconsPipe';

// #endregion

/**
 * Workspace-owned icon, emoji and monogram dialog using the private upstream application composition.
 *
 * @public
 */
@Component({
  selector: 'symphony-workspace-avatar-dialog-view',
  host: { class: 'block' },
  templateUrl: './WorkspaceAvatarDialogView.html',
  styleUrl: './WorkspaceAvatarDialogView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideViewPresenter(WorkspaceAvatarDialogViewPresenter)],
  imports: [
    TranslateDirective,
    AsyncPipe,
    AvatarComponent,
    ButtonComponent,
    ColorPickerComponent,
    ColorSwatchComponent,
    DialogContentDirective,
    DialogFooterDirective,
    DialogHeaderComponent,
    DialogHeaderDirective,
    EmojiComponent,
    FormFieldComponent,
    IconNameDirective,
    MessageComponent,
    SearchBoxComponent,
    SegmentComponent,
    SegmentItemComponent,
    TextBoxComponent,
    TextComponent,
    ToggleButtonComponent,
    WorkspaceAvatarIconsPipe,
    WorkspaceAvatarSourcePipe,
  ],
})
export class WorkspaceAvatarDialogView extends View<WorkspaceAvatarDialogViewPresenter> {}
