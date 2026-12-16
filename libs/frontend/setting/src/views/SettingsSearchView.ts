// #region Imports

import { provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  TranslateDirective,
  ButtonComponent,
  IconComponent,
  IconNameDirective,
  TextComponent,
  TooltipDirective,
  TypographyDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import { SettingsConditionalComponent } from '../components/SettingsConditionalComponent';
import { SettingsRowComponent } from '../components/SettingsRowComponent';
import { SettingsSearchControlComponent } from '../components/SettingsSearchControlComponent';
import { SettingsSearchHighlightPipe } from '../pipes/SettingsSearchHighlightPipe';
import { SettingsSearchViewPresenter } from '../view-presenters/SettingsSearchViewPresenter';

// #endregion

/**
 * `Search settings`: the settings matching the sidebar search, grouped by breadcrumb with the
 * match highlighted; a result changes its setting in place or opens its section.
 *
 * @public
 */
@Component({
  selector: 'symphony-settings-search-view',
  host: { class: 'flex min-w-0 flex-col gap-3' },
  imports: [
    TranslateDirective,
    ButtonComponent,
    IconComponent,
    IconNameDirective,
    SettingsConditionalComponent,
    SettingsRowComponent,
    SettingsSearchControlComponent,
    SettingsSearchHighlightPipe,
    TextComponent,
    TooltipDirective,
    TypographyDirective,
  ],
  providers: [provideViewPresenter(SettingsSearchViewPresenter)],
  templateUrl: './SettingsSearchView.html',
  styleUrl: './SettingsSearchView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsSearchView extends View<SettingsSearchViewPresenter> {}
