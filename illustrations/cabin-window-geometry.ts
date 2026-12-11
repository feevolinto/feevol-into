/**
 * CabinWindow geometry (FI-015), as plain numbers, so the intro's guarantee can be
 * tested: scaled 3.2x about its centre, the pane covers its container (D-046).
 *
 * The pane is a pill (a stadium: straight sides, half-circle ends). Its ends cut into
 * the corners, so it has to be larger than 1/3.2 of the container. These constants are
 * the same ones CabinWindow writes into its CSS.
 */

/** Pane width: the larger of this share of the container's width and of its height. */
export const PANE_WIDTH_CQW = 37.5;
export const PANE_WIDTH_CQH = 36.5;
/** Pane height runs from MIN to MAX times its width, held to this share of the container's height when it can be. */
export const PANE_MIN_ASPECT = 1.15;
export const PANE_MAX_ASPECT = 4 / 3;
export const PANE_HEIGHT_CQH = 70;
/** The zoom the spec asks for. */
export const CABIN_ZOOM = 3.2;

export interface Size {
  width: number;
  height: number;
}

/** The pane's size in a container of the given size, exactly as the CSS computes it. */
export function cabinPaneSize(container: Size): Size {
  const width = Math.max(
    (PANE_WIDTH_CQW / 100) * container.width,
    (PANE_WIDTH_CQH / 100) * container.height,
  );
  const height = Math.max(
    width * PANE_MIN_ASPECT,
    Math.min(width * PANE_MAX_ASPECT, (PANE_HEIGHT_CQH / 100) * container.height),
  );
  return { width, height };
}

/**
 * The smallest scale about the centre at which the pane covers the whole container:
 * every corner of the container, mapped back to unscaled space, lies inside the pill.
 */
export function cabinCoverScale(container: Size): number {
  const { width, height } = cabinPaneSize(container);
  const radius = width / 2;
  const straight = height / 2 - radius;
  const covers = (scale: number) => {
    const x = container.width / (2 * scale);
    const y = container.height / (2 * scale);
    if (x > radius || y > height / 2) return false;
    return y <= straight || x * x + (y - straight) ** 2 <= radius * radius;
  };
  let low = 1;
  let high = 16;
  for (let step = 0; step < 40; step += 1) {
    const middle = (low + high) / 2;
    if (covers(middle)) high = middle;
    else low = middle;
  }
  return high;
}
