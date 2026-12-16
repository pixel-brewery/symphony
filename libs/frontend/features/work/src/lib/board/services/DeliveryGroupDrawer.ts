// #region Imports

import { inject, Injectable } from '@angular/core';
import {
  DrawerService,
  type IDrawerRef,
} from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import type { IDeliveryGroupDrawerData } from '../view-presenters/IDeliveryGroupDrawerData';

// #endregion

/**
 * Opens the delivery group drawer for an existing group or a proposal.
 *
 * Only one delivery group drawer is ever open: a second request draws attention to it instead of
 * stacking another one.
 *
 * @public
 */
@Injectable({ providedIn: 'root' })
export class DeliveryGroupDrawer {
  // #region Fields

  private readonly _drawers = inject(DrawerService);
  private _ref?: IDrawerRef<IDeliveryGroupDrawerData>;

  // #endregion

  // #region Methods

  /**
   * Opens the drawer, or draws attention to the one already open.
   *
   * @param data - The group, proposal or requested move the drawer starts from.
   * @public
   */
  public async open(data: IDeliveryGroupDrawerData): Promise<void> {
    if (this._ref && this._drawers.isShown(this._ref)) {
      void this._ref.requestAttention();
      return;
    }
    const { DeliveryGroupDrawerView } = await import('../views/dialogs/DeliveryGroupDrawerView');
    const ref = this._drawers.show<IDeliveryGroupDrawerData>(DeliveryGroupDrawerView, { data });
    this._ref = ref;
    ref.closed.subscribe(() => {
      if (this._ref === ref) this._ref = undefined;
    });
  }

  // #endregion
}
