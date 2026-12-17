// #region Imports

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { VIEW_PRESENTER, View } from '@pixel-brewery/presenter-angular';
import {
  TranslateDirective,
  AvatarComponent,
  ButtonComponent,
  IconNameDirective,
  MessageComponent,
  SelectComponent,
  SelectItemComponent,
  SliderComponent,
  TextComponent,
  ToggleSwitchComponent,
  TypographyDirective,
} from '@pixel-brewery/mosaik-elements-angular';
import {
  SettingsConditionalComponent,
  SettingsGroupComponent,
  SettingsRowComponent,
} from '@symphony/frontend-setting';
import { NextFrameRefreshDirective } from '@symphony/frontend-core';
import { StorageSizePipe } from '@symphony/frontend-ui';
import { LocalCiInstanceDetailsPipe } from '../pipes/LocalCiInstanceDetailsPipe';
import { LocalCiInstanceLabelPipe } from '../pipes/LocalCiInstanceLabelPipe';
import { LocalCiPresetDetailsPipe } from '../pipes/LocalCiPresetDetailsPipe';
import { LocalCiPresetOptionLabelPipe } from '../pipes/LocalCiPresetOptionLabelPipe';
import { CiSettingsViewPresenter } from '../CiSettingsViewPresenter';
import { VirtualMachinesCardViewPresenter } from '../VirtualMachinesCardViewPresenter';

// #endregion

/**
 * The host-owned virtual machines: how they are specified, how much disk they may use, and which
 * ones exist right now. Whether a workspace runs GitHub Actions locally is decided per workspace.
 */
@Component({
  selector: 'symphony-virtual-machines-card',
  host: { class: 'flex min-w-0 flex-col gap-2' },
  imports: [
    NextFrameRefreshDirective,
    TranslateDirective,
    AvatarComponent,
    ButtonComponent,
    IconNameDirective,
    LocalCiInstanceDetailsPipe,
    LocalCiInstanceLabelPipe,
    LocalCiPresetDetailsPipe,
    LocalCiPresetOptionLabelPipe,
    MessageComponent,
    SelectComponent,
    SelectItemComponent,
    SettingsConditionalComponent,
    SettingsGroupComponent,
    SettingsRowComponent,
    SliderComponent,
    StorageSizePipe,
    TextComponent,
    ToggleSwitchComponent,
    TypographyDirective,
  ],
  providers: [
    CiSettingsViewPresenter,
    VirtualMachinesCardViewPresenter,
    { provide: VIEW_PRESENTER, useExisting: VirtualMachinesCardViewPresenter },
  ],
  templateUrl: './VirtualMachinesCardView.html',
  styleUrl: './VirtualMachinesCardView.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VirtualMachinesCardView extends View<VirtualMachinesCardViewPresenter> {}
