// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { View, provideViewPresenter } from '@pixel-brewery/presenter-angular';
import {
  TranslateDirective,
  SegmentComponent,
  SegmentItemComponent,
} from '@pixel-brewery/mosaik-elements-angular';
import { AppearanceSettingsViewPresenter } from './AppearanceSettingsViewPresenter';

// #endregion

/**
 * The `Light | Dark | System` theme segment, in Appearance and in search results.
 *
 * @public
 */
@Component({
  selector: 'symphony-theme-segment',
  host: { class: 'flex flex-none items-center' },
  imports: [TranslateDirective, SegmentComponent, SegmentItemComponent],
  providers: [provideViewPresenter(AppearanceSettingsViewPresenter)],
  templateUrl: './ThemeSegmentView.html',
  styleUrl: './ThemeSegmentView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemeSegmentView extends View<AppearanceSettingsViewPresenter> {}
