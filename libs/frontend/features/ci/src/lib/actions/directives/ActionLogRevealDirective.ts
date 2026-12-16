// #region Imports

import { Directive, ElementRef, inject } from '@angular/core';

// #endregion

/**
 * Brings one job of an action log into view inside its scrolling log surface and focuses it,
 * scrolling only as far as needed. Templates reach it through the `symphonyActionLogReveal` export.
 *
 * @public
 */
@Directive({
  selector: '[symphonyActionLogReveal]',
  exportAs: 'symphonyActionLogReveal',
})
export class ActionLogRevealDirective {
  // #region Fields

  private readonly _log = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  // #endregion

  // #region Methods

  /**
   * Focuses the job's section and scrolls the log so the section is fully visible, or so its top
   * edge is when it is taller than the log.
   *
   * @public
   * @param jobId - The job whose log section to reveal.
   */
  public reveal(jobId: string): void {
    const log = this._log;
    const job = log.querySelector<HTMLElement>(
      `[test-id="action-detail-job-${CSS.escape(jobId)}"]`,
    );
    if (!job) return;
    job.focus({ preventScroll: true });
    const viewport = log.getBoundingClientRect();
    const item = job.getBoundingClientRect();
    if (item.top < viewport.top || item.height >= viewport.height) {
      log.scrollTop += item.top - viewport.top;
    } else if (item.bottom > viewport.bottom) {
      log.scrollTop += item.bottom - viewport.bottom;
    }
  }

  // #endregion
}
