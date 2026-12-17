// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { View, provideViewPresenter } from '@pixel-brewery/presenter-angular';
import { TranslateDirective, ToggleSwitchComponent } from '@pixel-brewery/mosaik-elements-angular';
import { ArcadeEnabledToggleViewPresenter } from './ArcadeEnabledToggleViewPresenter';

// #endregion

/**
 * The `Show Arcade` switch, in Appearance › Navigation and in search results.
 *
 * @public
 */
@Component({
  selector: 'symphony-arcade-enabled-toggle',
  host: { class: 'flex flex-none items-center' },
  imports: [TranslateDirective, ToggleSwitchComponent],
  providers: [provideViewPresenter(ArcadeEnabledToggleViewPresenter)],
  templateUrl: './ArcadeEnabledToggleView.html',
  styleUrl: './ArcadeEnabledToggleView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArcadeEnabledToggleView extends View<ArcadeEnabledToggleViewPresenter> {}
