/**
 * The rule for hiding the header on scroll (FI-040): it hides while the page scrolls
 * down and returns as soon as it scrolls up. Near the top it always shows.
 */

/** The header never hides above this scroll position, in pixels. */
export const HEADER_ALWAYS_VISIBLE_BELOW = 96;
/** Smaller movements are ignored, so a resting finger or trackpad does not toggle it. */
export const HEADER_SCROLL_TOLERANCE = 6;

export function nextHeaderHidden(hidden: boolean, previousY: number, currentY: number): boolean {
  if (currentY < HEADER_ALWAYS_VISIBLE_BELOW) return false;
  const delta = currentY - previousY;
  if (delta > HEADER_SCROLL_TOLERANCE) return true;
  if (delta < -HEADER_SCROLL_TOLERANCE) return false;
  return hidden;
}
