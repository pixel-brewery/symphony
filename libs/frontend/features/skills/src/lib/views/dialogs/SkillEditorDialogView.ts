// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { View, provideViewPresenter } from '@pixel-brewery/presenter-angular';
import {
  TranslateDirective,
  BadgeComponent,
  ButtonComponent,
  DialogContentDirective,
  DialogFooterDirective,
  DialogHeaderComponent,
  DialogHeaderDirective,
  DismissComponent,
  DividerComponent,
  FileBoxComponent,
  IconNameDirective,
  SelectComponent,
  SelectItemComponent,
  TextBoxComponent,
  TextComponent,
  TypographyDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import { SkillEditorDialogViewPresenter } from '../../view-presenters/SkillEditorDialogViewPresenter';

// #endregion

/**
 * The skill package sheet: `New skill` and `Skill details`.
 *
 * @public
 */
@Component({
  selector: 'symphony-skill-editor-dialog-view',
  host: { class: 'block' },
  imports: [
    TranslateDirective,
    BadgeComponent,
    ButtonComponent,
    DialogContentDirective,
    DialogFooterDirective,
    DialogHeaderComponent,
    DialogHeaderDirective,
    DismissComponent,
    DividerComponent,
    FileBoxComponent,
    IconNameDirective,
    SelectComponent,
    SelectItemComponent,
    TextBoxComponent,
    TextComponent,
    TypographyDirective,
  ],
  providers: [provideViewPresenter(SkillEditorDialogViewPresenter)],
  templateUrl: './SkillEditorDialogView.html',
  styleUrl: './SkillEditorDialogView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkillEditorDialogView extends View<SkillEditorDialogViewPresenter> {}
