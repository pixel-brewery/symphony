// #region Imports

import { DestroyRef, Directive, inject } from '@angular/core';

// #endregion

/**
 * Returns focus to the element that had it when the host was created, once the host is destroyed,
 * as modal surfaces such as the command palette do when they close.
 *
 * @remarks
 * Focus stays where it is when the opener has left the document or itself opens a dialog
 * (`aria-haspopup="dialog"`), so the closing surface never reopens it.
 *
 * @public
 */
@Directive({
  selector: '[symphonyRestoreFocus]',
})
export class RestoreFocusDirective {
  // #region Ctor

  /** Remembers the focused element and restores it when the host is destroyed. @public */
  public constructor() {
    const opener = globalThis.document?.activeElement as HTMLElement | null | undefined;
    inject(DestroyRef).onDestroy(() => {
      if (opener?.isConnected && opener.getAttribute('aria-haspopup') !== 'dialog') opener.focus();
    });
  }

  // #endregion
}
