// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  FocusRequestDirective,
  RestoreFocusDirective,
  ScrollIntoViewDirective,
} from '@symphony/frontend-core';
import { View, provideViewPresenter } from '@pixel-brewery/presenter-angular';
import {
  TranslateDirective,
  BackdropComponent,
  CardComponent,
  EmptyStateComponent,
  IconComponent,
  KbdComponent,
  SearchBoxComponent,
  TextComponent,
  TypographyDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import { PaletteGroupLabelPipe } from '../pipes/PaletteGroupLabelPipe';
import { CommandPaletteViewPresenter } from '../view-presenters/CommandPaletteViewPresenter';

// #endregion

/**
 * The ⌘K command palette: a centred overlay over the dimmed window that searches work items, pull
 * requests, action runs and commands. `↑` and `↓` move the selection, `↵` opens it and `esc` or a
 * click on the dimmed window closes the palette.
 *
 * @public
 */
@Component({
  selector: 'symphony-command-palette',
  host: { class: 'absolute inset-0 z-10 block' },
  imports: [
    FocusRequestDirective,
    RestoreFocusDirective,
    ScrollIntoViewDirective,
    TranslateDirective,
    BackdropComponent,
    CardComponent,
    EmptyStateComponent,
    IconComponent,
    KbdComponent,
    PaletteGroupLabelPipe,
    SearchBoxComponent,
    TextComponent,
    TypographyDirective,
  ],
  providers: [provideViewPresenter(CommandPaletteViewPresenter)],
  templateUrl: './CommandPaletteView.html',
  styleUrl: './CommandPaletteView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CommandPaletteView extends View<CommandPaletteViewPresenter> {}
