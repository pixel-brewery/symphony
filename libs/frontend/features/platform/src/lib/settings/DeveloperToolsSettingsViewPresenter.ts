// #region Imports

import { computed, inject, Injectable } from '@angular/core';
import { Hydratable, ViewPresenter, command, type Command } from '@pixel-brewery/presenter-angular';
import { SettingsAlertService } from '@symphony/frontend-setting';
import type { RuntimeHealthDto } from '@symphony/ipc-contracts-platform';
import type { IRuntimeDependencyView } from '../models/IRuntimeDependencyView';
import type { RuntimeDependencyCommand } from '../models/RuntimeDependencyCommand';
import { PlatformStore } from '../state/PlatformStore';
import { translateLabel } from '@symphony/frontend-intl/labels';

// #endregion

/**
 * Presents native tool readiness and explicit Homebrew installation decisions.
 *
 * @public
 */
@Injectable()
export class DeveloperToolsSettingsViewPresenter extends Hydratable(ViewPresenter) {
  // #region Fields

  private readonly _alerts = inject(SettingsAlertService);
  /**
   * Sole native inspection and installer activity owner.
   *
   * @public
   * @readonly
   */
  public readonly store = inject(PlatformStore);
  /**
   * The runtime dependencies.
   *
   * @public
   * @readonly
   */
  public readonly runtimeDependencies = computed<readonly IRuntimeDependencyView[]>(() => {
    const health = this.store.runtimeHealth();
    if (!health) return [];
    return [
      this.runtimeDependency('homebrew', health.homebrew),
      this.runtimeDependency('git', health.git, 'git'),
      this.runtimeDependency('github-cli', health.githubCli, 'gh'),
      this.runtimeDependency('codex', health.agents.codex, 'codex'),
      this.runtimeDependency('claude', health.agents.claude, 'claude'),
      this.runtimeDependency('opencode', health.agents.opencode, 'opencode'),
    ];
  });

  private readonly _refreshRuntimeHealthCommand: Command<void> = command(
    () => void this.onExecuteRefreshRuntimeHealthCommand(),
  );

  private readonly _confirmInstallRuntimeDependencyCommand: Command<
    readonly [item: IRuntimeDependencyView, label: string]
  > = command(
    (parameters) => void this.onExecuteConfirmInstallRuntimeDependencyCommand(...parameters),
  );

  // #endregion

  // #region Properties

  /**
   * The refreshRuntimeHealth command.
   *
   * @public
   * @readonly
   */
  public get refreshRuntimeHealthCommand(): Command<void> {
    return this._refreshRuntimeHealthCommand;
  }

  /**
   * The confirmInstallRuntimeDependency command.
   *
   * @public
   * @readonly
   */
  public get confirmInstallRuntimeDependencyCommand(): Command<
    readonly [item: IRuntimeDependencyView, label: string]
  > {
    return this._confirmInstallRuntimeDependencyCommand;
  }

  // #endregion

  // #region Methods

  /**
   * Inspects tools on demand when the initial snapshot has no confirmed health.
   *
   * @public
   */
  public override onHydrate(): Promise<void> | undefined {
    return this.store.runtimeHealth() ? undefined : this.store.refreshRuntimeHealth();
  }

  /**
   * Refreshes the runtime health.
   *
   * @private
   */
  private onExecuteRefreshRuntimeHealthCommand(): void {
    void this.store.refreshRuntimeHealth();
  }

  /**
   * Confirms the install runtime dependency.
   *
   * @param item - Item.
   * @param label - Label.
   * @private
   */
  private onExecuteConfirmInstallRuntimeDependencyCommand(
    item: IRuntimeDependencyView,
    label: string,
  ): void {
    const command = item.installCommand;
    if (!command || item.health.available || !this.store.runtimeHealth()?.homebrew.available) {
      return;
    }
    void this._alerts
      .confirm({
        id: `install-runtime-dependency-${item.id}`,
        header: translateLabel('loc.symphony.labels.install.2cfbc93', label),
        get message() {
          return translateLabel(
            'loc.symphony.labels.homebrew.will.download.and.install.on.this.mac.symph.ad0a72f',
            label,
          );
        },
        tone: 'warning',
        confirmLabel: translateLabel('loc.symphony.labels.install.with.homebrew.7affa76'),
        cancelLabel: translateLabel('loc.symphony.labels.cancel.19766ed'),
      })
      .then((confirmed) => {
        if (confirmed) void this.store.installRuntimeDependency(command);
      });
  }

  private runtimeDependency(
    id: IRuntimeDependencyView['id'],
    health: RuntimeHealthDto['git'],
    installCommand?: RuntimeDependencyCommand,
  ): IRuntimeDependencyView {
    return {
      id,
      health,
      ...(installCommand ? { installCommand } : {}),
    };
  }

  // #endregion
}
