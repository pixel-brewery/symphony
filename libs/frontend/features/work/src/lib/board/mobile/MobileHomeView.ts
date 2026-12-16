// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { VIEW_PRESENTER, View } from '@pixel-brewery/presenter-angular';
import { RouterLink } from '@angular/router';
import {
  TranslateDirective,
  ButtonComponent,
  CardComponent,
  CardContentComponent,
  CellComponent,
  CellGroupComponent,
  PageComponent,
  PageContentComponent,
  PageHeaderComponent,
  ProgressBarComponent,
  TextComponent,
  TypographyDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import {
  AgentFigureComponent,
  AgentStateLabelPipe,
  PseudoLinkDirective,
} from '@symphony/frontend-ui/mobile';
import { MobileHomeViewPresenter } from './MobileHomeViewPresenter';
import { MobileDashboardFocusView } from './MobileDashboardFocusView';
import { MobileWorkItemCreateGroupView } from './MobileWorkItemCreateGroupView';
import { MobileDashboardFocusPipe } from '../pipes/MobileDashboardFocusPipe';

// #endregion

@Component({
  selector: 'symphony-mobile-home-view',
  host: { class: 'block' },
  imports: [
    TranslateDirective,
    AgentFigureComponent,
    AgentStateLabelPipe,
    ButtonComponent,
    CardComponent,
    CardContentComponent,
    CellComponent,
    CellGroupComponent,
    MobileDashboardFocusView,
    MobileDashboardFocusPipe,
    MobileWorkItemCreateGroupView,
    PageComponent,
    PageContentComponent,
    PageHeaderComponent,
    ProgressBarComponent,
    PseudoLinkDirective,
    RouterLink,
    TextComponent,
    TypographyDirective,
  ],
  providers: [
    MobileHomeViewPresenter,
    { provide: VIEW_PRESENTER, useExisting: MobileHomeViewPresenter },
  ],
  templateUrl: './MobileHomeView.html',
  styleUrl: './MobileHomeView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MobileHomeView extends View<MobileHomeViewPresenter> {}
