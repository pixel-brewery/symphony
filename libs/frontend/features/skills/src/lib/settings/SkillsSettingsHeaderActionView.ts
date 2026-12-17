// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { View, provideViewPresenter } from '@pixel-brewery/presenter-angular';
import {
  TranslateDirective,
  ButtonComponent,
  IconNameDirective,
  TooltipDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import { SkillsSettingsHeaderActionViewPresenter } from './SkillsSettingsHeaderActionViewPresenter';

// #endregion

/**
 * The `Skills` section's actions in the Settings window toolbar.
 *
 * @public
 */
@Component({
  selector: 'symphony-skills-settings-header-action',
  host: { class: 'contents' },
  imports: [TranslateDirective, ButtonComponent, IconNameDirective, TooltipDirective],
  providers: [provideViewPresenter(SkillsSettingsHeaderActionViewPresenter)],
  templateUrl: './SkillsSettingsHeaderActionView.html',
  styleUrl: './SkillsSettingsHeaderActionView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkillsSettingsHeaderActionView extends View<SkillsSettingsHeaderActionViewPresenter> {}
