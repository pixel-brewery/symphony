// #region Imports

import { NgTemplateOutlet } from '@angular/common';
import { View, provideViewPresenter } from '@pixel-brewery/presenter-angular';
import {
  ApplicationDatePipe as DatePipe,
  ApplicationDecimalPipe as DecimalPipe,
} from '@symphony/frontend-intl';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  TranslateDirective,
  ButtonComponent,
  ChoiceComponent,
  ChoiceGroupComponent,
  DialogContentDirective,
  DialogFooterDirective,
  DialogHeaderComponent,
  DialogHeaderDirective,
  DividerComponent,
  ExpanderComponent,
  FileBoxComponent,
  MessageComponent,
  ProgressBarComponent,
  SelectComponent,
  SelectItemComponent,
  SkeletonComponent,
  TextBoxComponent,
  TextComponent,
  ToggleSwitchComponent,
  TypographyDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import { GithubActionsAccountLabelPipe } from '@symphony/frontend-feature-ci/presentation';
import { SettingsConditionalComponent, SettingsRowComponent } from '@symphony/frontend-setting';
import { BooleanVariantPipe } from '@symphony/frontend-ui';
import { RepositoryValidationIssuesLabelPipe } from '../pipes/RepositoryValidationIssuesLabelPipe';
import { DeliverySettingsEditorViewPresenter } from './DeliverySettingsEditorViewPresenter';
import { NextFrameRefreshDirective } from '@symphony/frontend-core';

// #endregion

/** The repository and delivery-destination sheets of the Settings window. @public */
@Component({
  selector: 'symphony-delivery-settings-editor-view',
  host: { class: 'block' },
  imports: [
    NextFrameRefreshDirective,
    TranslateDirective,
    BooleanVariantPipe,
    ButtonComponent,
    ChoiceComponent,
    ChoiceGroupComponent,
    DatePipe,
    DecimalPipe,
    DialogContentDirective,
    DialogFooterDirective,
    DialogHeaderComponent,
    DialogHeaderDirective,
    DividerComponent,
    ExpanderComponent,
    FileBoxComponent,
    GithubActionsAccountLabelPipe,
    MessageComponent,
    NgTemplateOutlet,
    ProgressBarComponent,
    RepositoryValidationIssuesLabelPipe,
    SelectComponent,
    SelectItemComponent,
    SettingsConditionalComponent,
    SettingsRowComponent,
    SkeletonComponent,
    TextBoxComponent,
    TextComponent,
    ToggleSwitchComponent,
    TypographyDirective,
  ],
  providers: [provideViewPresenter(DeliverySettingsEditorViewPresenter)],
  templateUrl: './DeliverySettingsEditorView.html',
  styleUrl: './DeliverySettingsEditorView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeliverySettingsEditorView extends View<DeliverySettingsEditorViewPresenter> {}
