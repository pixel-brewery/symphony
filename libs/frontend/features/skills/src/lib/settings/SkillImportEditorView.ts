// #region Imports
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { View, provideViewPresenter } from '@pixel-brewery/presenter-angular';
import { NextFrameRefreshDirective } from '@symphony/frontend-core';
import {
  TranslateDirective,
  ButtonComponent,
  DialogContentDirective,
  DialogFooterDirective,
  DialogHeaderComponent,
  DialogHeaderDirective,
  DismissComponent,
  FileBoxComponent,
  IconNameDirective,
  SkeletonComponent,
  TextComponent,
  TypographyDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import { SkillImportEditorViewPresenter } from './SkillImportEditorViewPresenter';
// #endregion
/** The `Import skill` sheet of the Skills section. @public */
@Component({
  selector: 'symphony-skill-import-editor',
  host: { class: 'block' },
  imports: [
    NextFrameRefreshDirective,
    TranslateDirective,
    ButtonComponent,
    DialogContentDirective,
    DialogFooterDirective,
    DialogHeaderComponent,
    DialogHeaderDirective,
    DismissComponent,
    FileBoxComponent,
    IconNameDirective,
    SkeletonComponent,
    TextComponent,
    TypographyDirective,
  ],
  providers: [provideViewPresenter(SkillImportEditorViewPresenter)],
  templateUrl: './SkillImportEditorView.html',
  styleUrl: './SkillImportEditorView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkillImportEditorView extends View<SkillImportEditorViewPresenter> {}
