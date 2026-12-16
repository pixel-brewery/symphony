// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { View, provideViewPresenter } from '@pixel-brewery/presenter-angular';
import {
  TranslateDirective,
  ButtonComponent,
  DialogContentDirective,
  DialogFooterDirective,
  DialogHeaderComponent,
  DialogHeaderDirective,
  DismissComponent,
  SegmentComponent,
  SegmentItemComponent,
  TextBoxComponent,
  TextComponent,
  TypographyDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import { SkillRoleInstructionsEditorViewPresenter } from './SkillRoleInstructionsEditorViewPresenter';

// #endregion

/**
 * The instructions sheet of a built-in process role, opened from `Edit instructions` in `Skills`.
 *
 * @public
 */
@Component({
  selector: 'symphony-skill-role-instructions-editor-view',
  host: { class: 'block' },
  imports: [
    TranslateDirective,
    ButtonComponent,
    DialogContentDirective,
    DialogFooterDirective,
    DialogHeaderComponent,
    DialogHeaderDirective,
    DismissComponent,
    SegmentComponent,
    SegmentItemComponent,
    TextBoxComponent,
    TextComponent,
    TypographyDirective,
  ],
  providers: [provideViewPresenter(SkillRoleInstructionsEditorViewPresenter)],
  templateUrl: './SkillRoleInstructionsEditorView.html',
  styleUrl: './SkillRoleInstructionsEditorView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkillRoleInstructionsEditorView extends View<SkillRoleInstructionsEditorViewPresenter> {}
