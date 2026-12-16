// #region Imports

import { ViewPresenter } from '@pixel-brewery/presenter-angular';
import { DestroyRef, inject, Injectable, Injector, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ApplicationBootstrap } from '@symphony/frontend-core/bootstrap';
import { DESKTOP_CLIENT } from '@symphony/frontend-core/desktop';

// #endregion

@Injectable()
export class ShellViewPresenter extends ViewPresenter {
  // #region Fields

  private readonly _injector = inject(Injector);
  private readonly _isHydrating = signal(!window.location.hash.startsWith('#/menu-bar'));

  /**
   * Whether the main application is still completing its initial workspace hydration.
   *
   * @public
   * @readonly
   */
  public readonly isHydrating = this._isHydrating.asReadonly();

  // #endregion

  // #region Ctor

  /** Starts the startup hydration and follows the desktop shell's navigation requests. @public */
  public constructor() {
    super();
    if (this._isHydrating()) void this.hydrate();
    const router = inject(Router);
    const unsubscribe = inject(DESKTOP_CLIENT).onNavigate(
      (path) => void router.navigateByUrl(path),
    );
    inject(DestroyRef).onDestroy(unsubscribe);
  }

  // #endregion

  // #region Methods

  private async hydrate(): Promise<void> {
    try {
      await this._injector.get(ApplicationBootstrap).initialize();
    } catch (error: unknown) {
      console.error('Symphony could not complete its startup hydration.', error);
    } finally {
      this._isHydrating.set(false);
    }
  }

  // #endregion
}
