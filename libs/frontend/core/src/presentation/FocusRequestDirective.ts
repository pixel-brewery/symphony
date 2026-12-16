// #region Imports

import { afterNextRender, Directive, effect, ElementRef, inject, input } from '@angular/core';

// #endregion

/**
 * Focuses its host after the first render and again whenever the bound request changes, so a
 * presenter can ask for focus by changing a signal, for example a counter.
 *
 * @remarks
 * Mosaik fields render their inner input when they connect, so a first focus can precede that
 * render; the directive then focuses once more on the next animation frame.
 *
 * @public
 */
@Directive({
  selector: '[symphonyFocusRequest]',
})
export class FocusRequestDirective {
  // #region Fields

  /** Each change of this value focuses the host again. @public @readonly */
  public readonly request = input<unknown>(undefined, { alias: 'symphonyFocusRequest' });

  private readonly _host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  // #endregion

  // #region Ctor

  /** Focuses after the first render and on every later request. @public */
  public constructor() {
    let initial = true;
    effect(() => {
      this.request();
      if (initial) {
        initial = false;
        return;
      }
      this.focus();
    });
    afterNextRender(() => this.focus());
  }

  // #endregion

  // #region Methods

  private focus(): void {
    const host = this._host;
    host.focus();
    if (!host.matches(':focus-within')) requestAnimationFrame(() => host.focus());
  }

  // #endregion
}
