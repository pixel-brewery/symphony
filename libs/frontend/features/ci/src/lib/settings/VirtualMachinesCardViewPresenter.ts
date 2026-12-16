// #region Imports

import { inject, Injectable } from '@angular/core';
import { ViewPresenter, command } from '@pixel-brewery/presenter-angular';
import { CI_SETTINGS_CONFIGURATION } from '../ports/CiSettingsConfigurationToken';
import { CI_SETTINGS_CONTEXT } from '../ports/CiSettingsContextToken';
import { CiSettingsViewPresenter } from './CiSettingsViewPresenter';
import { localCiResourceMinimums, type ILocalCiResourceLimits } from '@symphony/domain-ci';
import { translateLabel } from '@symphony/frontend-intl/labels';

// #endregion

/**
 * Applies the virtual-machine settings of System as soon as they change: the resource preset and
 * warm reuse on change, the custom resources when a slider is released. A failed save shows the
 * stored machine specification again.
 *
 * @public
 */
@Injectable()
export class VirtualMachinesCardViewPresenter extends ViewPresenter {
  // #region Fields

  private readonly _context = inject(CI_SETTINGS_CONTEXT);
  private readonly _configuration = inject(CI_SETTINGS_CONFIGURATION);
  private _saving: Promise<void> = Promise.resolve();

  /**
   * The CI settings projections and drafts this card shares with Local GitHub Actions.
   *
   * @public
   * @readonly
   */
  public readonly ci = inject(CiSettingsViewPresenter);

  /**
   * Chooses a resource preset and saves it.
   *
   * @public
   * @readonly
   */
  public readonly setResourcePresetCommand = command<unknown>((event) => {
    this.ci.updateLocalCiResourcePresetCommand.execute(event);
    this.save();
  });

  /**
   * Keeps machines warm between runs, or not, and saves it.
   *
   * @public
   * @readonly
   */
  public readonly setReuseCommand = command<boolean>((enabled) => {
    if (this.ci.localCi().reuseVirtualMachine === enabled) return;
    this.ci.updateLocalCiReuseCommand.execute(enabled);
    this.save();
  });

  /**
   * Saves the custom resources once a slider is released.
   *
   * @public
   * @readonly
   */
  public readonly commitCustomResourcesCommand = command<void>(() => this.save());

  /** The resource presets a workspace can pick, in display order. @public @readonly */
  public readonly presets = ['compact', 'balanced', 'performance', 'custom'] as const;

  /** The resources a custom preset edits, with their units and minimums. @public @readonly */
  public readonly customResources: readonly {
    readonly key: keyof ILocalCiResourceLimits;
    readonly testId: string;
    readonly label: string;
    readonly unit: string;
    readonly minimum: number;
  }[] = [
    { key: 'cpus', testId: 'cpus', label: 'CPUs', unit: ' CPUs', minimum: 2 },
    {
      key: 'memoryGiB',
      testId: 'memory',
      get label() {
        return translateLabel('loc.symphony.labels.memory.c3963ae');
      },
      unit: ' GB',
      minimum: localCiResourceMinimums.memoryGiB,
    },
    {
      key: 'diskGiB',
      testId: 'disk',
      get label() {
        return translateLabel('loc.symphony.labels.virtual.disk.97962ea');
      },
      unit: ' GB',
      minimum: 8,
    },
    {
      key: 'cacheGiB',
      testId: 'cache',
      get label() {
        return translateLabel('loc.symphony.labels.shared.cache.2822f85');
      },
      unit: ' GB',
      minimum: 1,
    },
  ];

  // #endregion

  // #region Methods

  /**
   * Starts the shared CI presenter's hydration with this card.
   *
   * @public
   * @inheritdoc
   */
  public override initialize(): void {
    super.initialize();
    this.ci.initialize();
  }

  /**
   * Releases the shared CI presenter with this card.
   *
   * @public
   * @inheritdoc
   */
  public override dispose(): void {
    this.ci.dispose();
    super.dispose();
  }

  /** Saves the machine specification after any save still in flight. */
  private save(): void {
    this._saving = this._saving.then(async () => {
      const current = this._context.settings();
      if (!current) return;
      const localCi = this.ci.localCi();
      if (JSON.stringify(localCi) === JSON.stringify(current.localCi)) return;
      const saved = await this._configuration.saveSettings({ ...current, localCi });
      if (!saved) this.ci.localCi.set({ ...current.localCi });
    });
  }

  // #endregion
}
