// #region Imports

import { inject, Injectable } from '@angular/core';
import {
  DrawerService,
  type IDrawerRef,
} from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import { ExecutionDrawerView } from '../views/drawers/ExecutionDrawerView';
import type { IExecutionDrawerData } from '../views/drawers/IExecutionDrawerData';

// #endregion

/**
 * Opens the agent execution drawer, the single entry point for an execution's activity.
 *
 * Only one execution drawer is ever open: a second request draws attention to it instead of
 * stacking another one.
 *
 * @public
 */
@Injectable({ providedIn: 'root' })
export class ExecutionDrawer {
  // #region Fields

  private readonly _drawers = inject(DrawerService);
  private _ref?: IDrawerRef<IExecutionDrawerData>;

  // #endregion

  // #region Methods

  /**
   * Opens the drawer for an execution, or draws attention to the one already open.
   *
   * @param executionId - The execution the drawer shows.
   * @public
   */
  public open(executionId: string): void {
    if (this._ref && this._drawers.isShown(this._ref)) {
      void this._ref.requestAttention();
      return;
    }
    const ref = this._drawers.show<IExecutionDrawerData>(ExecutionDrawerView, {
      data: { executionId },
    });
    this._ref = ref;
    ref.closed.subscribe(() => {
      if (this._ref === ref) this._ref = undefined;
    });
  }

  // #endregion
}
