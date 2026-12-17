// #region Imports

import { afterNextRender, DestroyRef, Directive, ElementRef, inject, output } from '@angular/core';

// #endregion

/**
 * Reports the host's full content height, at most once per animation frame, whenever the host
 * resizes or its content changes.
 *
 * @remarks
 * The menu-bar window sizes itself to its panel: the panel's presenter turns the reported height
 * into a bounded window-size request.
 *
 * @public
 */
@Directive({
  selector: '[symphonyContentHeight]',
})
export class ContentHeightDirective {
  // #region Fields

  /** The host's rounded-up `scrollHeight` after each settled change. @public @readonly */
  public readonly contentHeight = output<number>({ alias: 'symphonyContentHeight' });

  private readonly _host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private _frame?: number;

  // #endregion

  // #region Ctor

  /** Observes the host from its first render until it is destroyed. @public */
  public constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const resizeObserver = new ResizeObserver(() => this.schedule());
      const mutationObserver = new MutationObserver(() => this.schedule());
      resizeObserver.observe(this._host);
      mutationObserver.observe(this._host, { attributes: true, childList: true, subtree: true });
      this.schedule();
      destroyRef.onDestroy(() => {
        resizeObserver.disconnect();
        mutationObserver.disconnect();
        if (this._frame !== undefined) window.cancelAnimationFrame(this._frame);
      });
    });
  }

  // #endregion

  // #region Methods

  private schedule(): void {
    if (this._frame !== undefined) window.cancelAnimationFrame(this._frame);
    this._frame = window.requestAnimationFrame(() => {
      this._frame = undefined;
      this.contentHeight.emit(Math.ceil(this._host.scrollHeight));
    });
  }

  // #endregion
}
