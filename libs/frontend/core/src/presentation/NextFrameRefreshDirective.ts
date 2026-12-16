// #region Imports

import { ChangeDetectorRef, DestroyRef, Directive, effect, inject, input } from '@angular/core';

// #endregion

/**
 * Runs one extra change-detection pass of its View on the next animation frame each time the bound
 * trigger changes, and once when it is first rendered.
 *
 * @remarks
 * Some Mosaik slot and settings surfaces render their content after Angular has checked the
 * OnPush View, so the View checks itself once more on the following frame. Bind the presenter
 * signals that must settle first, for example `[symphonyNextFrameRefresh]="presenter.refresh()"`.
 * A trigger of exactly `false` skips the pass, so a View can wait for hydration to finish.
 *
 * @public
 */
@Directive({
  selector: '[symphonyNextFrameRefresh]',
})
export class NextFrameRefreshDirective {
  // #region Fields

  /** The value whose every change schedules a refresh; `false` skips it. @public @readonly */
  public readonly trigger = input<unknown>(undefined, { alias: 'symphonyNextFrameRefresh' });

  // #endregion

  // #region Ctor

  /** Schedules the View refresh for every trigger change until the View is destroyed. @public */
  public constructor() {
    const changeDetector = inject(ChangeDetectorRef);
    let destroyed = false;
    inject(DestroyRef).onDestroy(() => (destroyed = true));
    effect(() => {
      if (this.trigger() === false) return;
      window.requestAnimationFrame(() => {
        if (!destroyed) changeDetector.detectChanges();
      });
    });
  }

  // #endregion
}
