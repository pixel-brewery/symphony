// #region Imports

import { inject, Injectable } from '@angular/core';
import {
  DrawerService,
  type IDrawerRef,
} from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import { ActionDrawerView } from '../views/drawers/ActionDrawerView';
import type { IActionDrawerData } from '../views/drawers/IActionDrawerData';

// #endregion

/**
 * Opens the action run drawer, the single entry point for a run's log and controls.
 *
 * The Actions page and the run rail both end here, so only one action drawer is ever open: a
 * second request draws attention to it instead of stacking another one.
 *
 * @public
 */
@Injectable({ providedIn: 'root' })
export class ActionDrawer {
  // #region Fields

  private readonly _drawers = inject(DrawerService);
  private _ref?: IDrawerRef<IActionDrawerData>;

  // #endregion

  // #region Methods

  /**
   * Opens the drawer for a run, or draws attention to the one already open.
   *
   * @param data - The run the drawer shows.
   * @public
   */
  public open(data: IActionDrawerData): void {
    if (this._ref && this._drawers.isShown(this._ref)) {
      void this._ref.requestAttention();
      return;
    }
    const ref = this._drawers.show<IActionDrawerData>(ActionDrawerView, { data });
    this._ref = ref;
    ref.closed.subscribe(() => {
      if (this._ref === ref) this._ref = undefined;
    });
  }

  // #endregion
}
