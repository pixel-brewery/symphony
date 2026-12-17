// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { View, provideViewPresenter } from '@pixel-brewery/presenter-angular';
import {
  TranslateDirective,
  SkeletonComponent,
  ToggleSwitchComponent,
} from '@pixel-brewery/mosaik-elements-angular';
import { KeepAwakeToggleViewPresenter } from '../view-presenters/KeepAwakeToggleViewPresenter';

// #endregion

/**
 * The `Keep this Mac awake while tasks run` switch, in the Sleep group and in search results.
 *
 * @public
 */
@Component({
  selector: 'symphony-keep-awake-toggle',
  host: { class: 'flex flex-none items-center' },
  imports: [TranslateDirective, SkeletonComponent, ToggleSwitchComponent],
  providers: [provideViewPresenter(KeepAwakeToggleViewPresenter)],
  templateUrl: './KeepAwakeToggleView.html',
  styleUrl: './KeepAwakeToggleView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KeepAwakeToggleView extends View<KeepAwakeToggleViewPresenter> {}
