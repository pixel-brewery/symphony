// #region Imports

import { provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NextFrameRefreshDirective } from '@symphony/frontend-core';
import { TranslateDirective, ButtonComponent } from '@pixel-brewery/mosaik-elements-angular';
import { UpdateActionsViewPresenter } from '../view-presenters/UpdateActionsViewPresenter';

// #endregion

@Component({
  selector: 'symphony-update-actions',
  host: { class: 'block' },
  imports: [NextFrameRefreshDirective, TranslateDirective, ButtonComponent],
  providers: [provideViewPresenter(UpdateActionsViewPresenter)],
  templateUrl: './UpdateActionsView.html',
  styleUrl: './UpdateActionsView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UpdateActionsView extends View<UpdateActionsViewPresenter> {}
