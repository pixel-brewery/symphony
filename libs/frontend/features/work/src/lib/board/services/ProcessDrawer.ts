// #region Imports

import { inject, Injectable } from '@angular/core';
import {
  DrawerService,
  type IDrawerRef,
} from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';

// #endregion

/**
 * Opens the process drawer that follows one work item through its delivery flow.
 *
 * The drawer has its own reference rather than the task drawer's, so an operator can keep the
 * details open while following the process. Only one process drawer is ever open: a second
 * request draws attention to it instead of stacking another one.
 *
 * @public
 */
@Injectable({ providedIn: 'root' })
export class ProcessDrawer {
  // #region Fields

  private readonly _drawers = inject(DrawerService);
  private _ref?: IDrawerRef<{ workItemId: string }>;
  private _pending = false;

  // #endregion

  // #region Methods

  /**
   * Opens the drawer for a work item, or draws attention to the one already open.
   *
   * @param workItemId - The work item whose process is shown.
   * @public
   */
  public async open(workItemId: string): Promise<void> {
    // Claimed before the await below: the drawer reference only exists once the view has loaded,
    // so a second activation during the import would open a second drawer.
    if (this._pending) return;
    if (this._ref && this._drawers.isShown(this._ref)) {
      void this._ref.requestAttention();
      return;
    }
    this._pending = true;

    try {
      // Imported on demand: this view is the only code that pulls in the graph rendering
      // library, and the board feature barrel is reachable from the eager entry bundle.
      const { ProcessDrawerView } = await import('@symphony/frontend-feature-workflow');
      const ref = this._drawers.show<{ workItemId: string }>(ProcessDrawerView, {
        data: { workItemId },
      });
      this._ref = ref;
      ref.closed.subscribe(() => {
        if (this._ref === ref) this._ref = undefined;
      });
    } finally {
      this._pending = false;
    }
  }

  // #endregion
}
