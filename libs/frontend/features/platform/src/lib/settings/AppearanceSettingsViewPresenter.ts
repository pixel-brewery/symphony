// #region Imports

import { inject, Injectable } from '@angular/core';
import { Hydratable, ViewPresenter, command } from '@pixel-brewery/presenter-angular';
import { ApplicationLocalization, type ApplicationLanguage } from '@symphony/frontend-intl';
import { PLATFORM_SETTINGS_CONTEXT } from '../ports/PlatformSettingsContextToken';
import { AppearanceSettingsStore } from '../state/AppearanceSettingsStore';
import { translateLabel } from '@symphony/frontend-intl/labels';
import { SettingsViewSlot } from '@symphony/frontend-setting';

// #endregion

/**
 * Presents Appearance's colour theme, which applies as soon as it is chosen.
 *
 * @public
 */
@Injectable()
export class AppearanceSettingsViewPresenter extends Hydratable(ViewPresenter) {
  // #region Fields

  private readonly _store = inject(AppearanceSettingsStore);
  private readonly _context = inject(PLATFORM_SETTINGS_CONTEXT);
  private readonly _localization = inject(ApplicationLocalization);

  /**
   * The browser-profile language, independent of a workspace's content.
   *
   * @public
   * @readonly
   */
  public readonly language = this._localization.language;

  /**
   * Applies and remembers the selected language.
   *
   * @public
   * @readonly
   */
  public readonly updateLanguageCommand = command<ApplicationLanguage>((language) =>
    this._localization.setLanguage(language),
  );

  /**
   * The chosen theme.
   *
   * @public
   * @readonly
   */
  public readonly theme = this._store.theme;

  /**
   * Applies a theme.
   *
   * @public
   * @readonly
   */
  public readonly updateThemeCommand = this._store.updateThemeCommand;

  /** The outlet slot for appearance settings contributed by features. @public @readonly */
  public readonly appearanceSlot = SettingsViewSlot.Appearance;

  /** The selectable color themes. @public @readonly */
  public readonly themes = [
    {
      value: 'light',
      get label() {
        return translateLabel('loc.symphony.labels.light.dbcd5e7');
      },
    },
    {
      value: 'dark',
      get label() {
        return translateLabel('loc.symphony.labels.dark.60acc53');
      },
    },
    { value: 'system', label: 'System' },
  ] as const;

  // #endregion

  // #region Methods

  /**
   * Hydrates only when authoritative settings have not loaded.
   *
   * @public
   */
  public override onHydrate(): Promise<void> | undefined {
    return this._context.settings() ? undefined : this._context.refreshConfiguration();
  }

  // #endregion
}
