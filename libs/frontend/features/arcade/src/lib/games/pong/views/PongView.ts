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
import { PongViewPresenter } from '../view-presenters/PongViewPresenter';

// #endregion

/** Original two-player Pong with Symphony menus; the presenter owns the match. @public */
@Component({
  selector: 'symphony-pong-view',
  standalone: true,
  host: { class: 'flex h-full min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden' },
  imports: [
    TranslateDirective,
    ArcadeCanvasDirective,
    ButtonComponent,
    CardActionsComponent,
    CardComponent,
    CardContentComponent,
    CardHeaderComponent,
    CommandDirective,
    FormField,
    FormFieldComponent,
    FormFieldStateDirective,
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
    provideViewPresenter(PongViewPresenter),
    { provide: KBD_DEFAULT_PROPS, useValue: { value: [] } },
  ],
  templateUrl: './PongView.html',
  styleUrl: './PongView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PongView extends View<PongViewPresenter> {}
