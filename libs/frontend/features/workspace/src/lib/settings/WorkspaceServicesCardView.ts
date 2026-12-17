// #region Imports

import { provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  TranslateDirective,
  ViewSlotOutletComponent,
} from '@pixel-brewery/mosaik-elements-angular';
import { SettingsGroupComponent, SettingsSelectionDirective } from '@symphony/frontend-setting';
import { WorkspaceServicesViewPresenter } from './WorkspaceServicesViewPresenter';

// #endregion

/**
 * The workspace's `Connected services` section: boards, configured accounts, feedback intake and
 * the services that can still be connected, each group contributed by its owning feature.
 *
 * @public
 */
@Component({
  selector: 'symphony-workspace-services-card-view',
  host: { class: 'block' },
  imports: [
    TranslateDirective,
    SettingsGroupComponent,
    SettingsSelectionDirective,
    ViewSlotOutletComponent,
  ],
  providers: [provideViewPresenter(WorkspaceServicesViewPresenter)],
  templateUrl: './WorkspaceServicesCardView.html',
  styleUrl: './WorkspaceServicesCardView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkspaceServicesCardView extends View<WorkspaceServicesViewPresenter> {}
