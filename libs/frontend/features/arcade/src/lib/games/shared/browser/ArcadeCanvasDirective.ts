// #region Imports

import {
  afterNextRender,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  untracked,
} from '@angular/core';
import { ArcadeCanvasController } from './ArcadeCanvasController';
import type { IArcadeCanvasBinding } from './IArcadeCanvasBinding';

// #endregion

/**
 * Owns the browser lifecycle of one arcade playfield canvas: it starts the shared canvas controller
 * once the canvas is rendered, releases held inputs whenever the presenter says so, and disposes the
 * controller with the View. Templates reach `focus()` through the `symphonyArcadeCanvas` export.
 *
 * @public
 */
@Directive({
  selector: 'canvas[symphonyArcadeCanvas]',
  exportAs: 'symphonyArcadeCanvas',
})
export class ArcadeCanvasDirective<TInput extends string> {
  // #region Fields

  /** Presenter-owned callbacks and key map for the controller. @public @readonly */
  public readonly binding = input.required<IArcadeCanvasBinding<TInput>>({
    alias: 'symphonyArcadeCanvas',
  });

  /** Releases every held key and pointer while `true`, for example on menus or pause. @public @readonly */
  public readonly inputsReleased = input(false, { alias: 'symphonyArcadeCanvasInputsReleased' });

  /**
   * Each change after the first render returns keyboard focus to the playfield, so a presenter can
   * ask for focus by changing a Signal, for example a counter.
   *
   * @public
   * @readonly
   */
  public readonly focusRequest = input<unknown>(undefined, {
    alias: 'symphonyArcadeCanvasFocusRequest',
  });

  private _controller: ArcadeCanvasController<TInput> | undefined;

  // #endregion

  // #region Ctor

  /** Starts the controller after the first render and disposes it with the host. @public */
  public constructor() {
    const canvas = inject<ElementRef<HTMLCanvasElement>>(ElementRef).nativeElement;
    afterNextRender(() => {
      this._controller = new ArcadeCanvasController({ ...untracked(this.binding), canvas });
      if (untracked(this.inputsReleased)) this._controller.releaseInputs();
    });
    effect(() => {
      if (this.inputsReleased()) this._controller?.releaseInputs();
    });
    let initialFocusRequest = true;
    effect(() => {
      this.focusRequest();
      if (initialFocusRequest) {
        initialFocusRequest = false;
        return;
      }
      untracked(() => this.focus());
    });
    inject(DestroyRef).onDestroy(() => this._controller?.dispose());
  }

  // #endregion

  // #region Methods

  /** Moves keyboard focus to the playfield after the current event settles. @public */
  public focus(): void {
    queueMicrotask(() => this._controller?.focus());
  }

  // #endregion
}
