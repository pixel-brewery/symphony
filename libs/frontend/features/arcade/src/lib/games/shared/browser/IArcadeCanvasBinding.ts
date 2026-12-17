// #region Imports

import type { IArcadeCanvasOptions } from './IArcadeCanvasOptions';

// #endregion

/**
 * The presenter-owned half of an arcade canvas: every callback and input map the shared canvas
 * controller needs, without the canvas element itself, which only the View's directive owns.
 *
 * @public
 */
export type IArcadeCanvasBinding<TInput extends string> = Omit<
  IArcadeCanvasOptions<TInput>,
  'canvas'
>;
