// #region Imports

import { provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  TranslateDirective,
  AvatarComponent,
  ButtonComponent,
  IconNameDirective,
  DotComponent,
  IconComponent,
  ProgressRingComponent,
  TextComponent,
  TooltipDirective,
  TypographyDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import { AgentActivityLabelPipe } from '../pipes/AgentActivityLabelPipe';
import { AgentActivityVariantPipe } from '../pipes/AgentActivityVariantPipe';
import { RailRunStatePresentationPipe } from '../pipes/RailRunStatePresentationPipe';
import { RunPanelViewPresenter } from '../view-presenters/RunPanelViewPresenter';

// #endregion

/**
 * The sidebar's run panel: the `Agents | Actions` switch with each agent's current activity or
 * the current action runs.
 *
 * @public
 */
@Component({
  selector: 'symphony-run-panel',
  host: { class: 'block' },
  imports: [
    TranslateDirective,
    AgentActivityLabelPipe,
    AgentActivityVariantPipe,
    AvatarComponent,
    ButtonComponent,
    IconNameDirective,
    DotComponent,
    IconComponent,
    ProgressRingComponent,
    RailRunStatePresentationPipe,
    TextComponent,
    TooltipDirective,
    TypographyDirective,
  ],
  providers: [provideViewPresenter(RunPanelViewPresenter)],
  templateUrl: './RunPanelView.html',
  styleUrl: './RunPanelView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RunPanelView extends View<RunPanelViewPresenter> {}
