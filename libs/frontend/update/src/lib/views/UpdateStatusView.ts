// #region Imports

import { provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NextFrameRefreshDirective } from '@symphony/frontend-core';
import { CellComponent } from '@pixel-brewery/mosaik-elements-angular';
import { UpdateDetailsPipe } from '../pipes/UpdateDetailsPipe';
import { UpdateStatusLabelPipe } from '../pipes/UpdateStatusLabelPipe';
import { UpdateStatusViewPresenter } from '../view-presenters/UpdateStatusViewPresenter';

// #endregion

@Component({
  selector: 'symphony-update-status',
  host: { class: 'block' },
  imports: [NextFrameRefreshDirective, CellComponent, UpdateDetailsPipe, UpdateStatusLabelPipe],
  providers: [provideViewPresenter(UpdateStatusViewPresenter)],
  templateUrl: './UpdateStatusView.html',
  styleUrl: './UpdateStatusView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UpdateStatusView extends View<UpdateStatusViewPresenter> {}
