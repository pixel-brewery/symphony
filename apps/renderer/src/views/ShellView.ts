// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { ShellViewPresenter } from '../view-presenters/ShellViewPresenter';
import { TranslateDirective } from '@pixel-brewery/mosaik-elements-angular';

// #endregion

@Component({
  selector: 'symphony-shell',
  host: { class: 'block' },
  imports: [TranslateDirective, RouterOutlet],
  providers: [provideViewPresenter(ShellViewPresenter)],
  templateUrl: './ShellView.html',
  styleUrl: './ShellView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShellView extends View<ShellViewPresenter> {}
