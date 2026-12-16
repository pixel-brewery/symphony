// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { View, provideViewPresenter } from '@pixel-brewery/presenter-angular';
import {
  TranslateDirective,
  DotComponent,
  SkeletonComponent,
} from '@pixel-brewery/mosaik-elements-angular';
import { SettingsGroupComponent, SettingsRowComponent } from '@symphony/frontend-setting';
import { KeepAwakeDetailsPipe } from '../pipes/KeepAwakeDetailsPipe';
import { KeepAwakeStatusLabelPipe } from '../pipes/KeepAwakeStatusLabelPipe';
import { PowerSettingsCardViewPresenter } from '../view-presenters/PowerSettingsCardViewPresenter';
import { KeepAwakeToggleView } from './KeepAwakeToggleView';

// #endregion

/**
 * System › `Sleep`, owned by the desktop interaction capability.
 *
 * @public
 */
@Component({
  selector: 'symphony-power-settings-card',
  host: { class: 'flex min-w-0 flex-col' },
  imports: [
    TranslateDirective,
    DotComponent,
    KeepAwakeDetailsPipe,
    KeepAwakeStatusLabelPipe,
    KeepAwakeToggleView,
    SettingsGroupComponent,
    SettingsRowComponent,
    SkeletonComponent,
  ],
  providers: [provideViewPresenter(PowerSettingsCardViewPresenter)],
  templateUrl: './PowerSettingsCardView.html',
  styleUrl: './PowerSettingsCardView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PowerSettingsCardView extends View<PowerSettingsCardViewPresenter> {}
