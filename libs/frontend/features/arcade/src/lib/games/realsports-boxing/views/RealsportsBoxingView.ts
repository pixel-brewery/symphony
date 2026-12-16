// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormField } from '@angular/forms/signals';
import { CommandDirective, provideViewPresenter, View } from '@pixel-brewery/presenter-angular';
import {
  TranslateDirective,
  ButtonComponent,
  CardActionsComponent,
  CardComponent,
  CardContentComponent,
  CardHeaderComponent,
  FormFieldComponent,
  FormFieldStateDirective,
  IconNameDirective,
  KBD_DEFAULT_PROPS,
  KbdComponent,
  PageComponent,
  PageContentComponent,
  PageHeaderComponent,
  SelectComponent,
  SelectItemComponent,
  TextComponent,
  TypographyDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import { ArcadeCanvasDirective } from '../../shared/browser/ArcadeCanvasDirective';
import { RealsportsBoxingViewPresenter } from '../view-presenters/RealsportsBoxingViewPresenter';
import { BoxingContenderNamePipe } from './BoxingContenderNamePipe';

// #endregion

/** The original boxing match with Symphony menus; the presenter owns the match. @public */
@Component({
  selector: 'symphony-realsports-boxing-view',
  host: { class: 'flex h-full min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden' },
  imports: [
    TranslateDirective,
    ArcadeCanvasDirective,
    BoxingContenderNamePipe,
    ButtonComponent,
    CardActionsComponent,
    CardComponent,
    CardContentComponent,
    CardHeaderComponent,
    CommandDirective,
    FormField,
    FormFieldComponent,
    FormFieldStateDirective,
    IconNameDirective,
    KbdComponent,
    PageComponent,
    PageContentComponent,
    PageHeaderComponent,
    SelectComponent,
    SelectItemComponent,
    TextComponent,
    TypographyDirective,
  ],
  providers: [
    provideViewPresenter(RealsportsBoxingViewPresenter),
    { provide: KBD_DEFAULT_PROPS, useValue: { value: [] } },
  ],
  templateUrl: './RealsportsBoxingView.html',
  styleUrl: './RealsportsBoxingView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RealsportsBoxingView extends View<RealsportsBoxingViewPresenter> {}
