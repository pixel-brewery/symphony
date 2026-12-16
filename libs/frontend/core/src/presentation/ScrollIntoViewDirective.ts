// #region Imports

import { afterRenderEffect, Directive, ElementRef, inject, input } from '@angular/core';

// #endregion

/**
 * Scrolls its host into the nearest visible position of its scroll container after every render in
 * which it is active, for example the selected option of a list.
 *
 * @public
 */
@Directive({
  selector: '[symphonyScrollIntoView]',
})
export class ScrollIntoViewDirective {
  // #region Fields

  /** Whether the host should be scrolled into view. @public @readonly */
  public readonly active = input(false, { alias: 'symphonyScrollIntoView' });

  // #endregion

  // #region Ctor

  /** Scrolls the host into view whenever it becomes active. @public */
  public constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterRenderEffect(() => {
      if (this.active()) host.scrollIntoView?.({ block: 'nearest' });
    });
  }

  // #endregion
}
