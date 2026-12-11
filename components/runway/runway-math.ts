/**
 * The runway's arithmetic (FI-024), kept free of the DOM so it can be unit-tested.
 * All lengths are CSS pixels; all progress values run from 0 to 1.
 */

/** Past this scroll progress the plane takes off. */
export const TAKEOFF_START = 0.92;
/** The take-off tilt, in degrees. */
export const TAKEOFF_TILT = -12;

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** How far the page can scroll: 0 when it fits the viewport. */
export function maxScroll(pageHeight: number, viewportHeight: number): number {
  return Math.max(0, pageHeight - viewportHeight);
}

/** Scroll progress, 0 at the top and 1 at the very bottom. A page that cannot scroll is at 0. */
export function scrollProgress(
  scrollY: number,
  pageHeight: number,
  viewportHeight: number,
): number {
  const max = maxScroll(pageHeight, viewportHeight);
  return max === 0 ? 0 : clamp01(scrollY / max);
}

/**
 * Where a section's marker sits along the runway: the scroll progress at which that
 * section's top reaches the top of the viewport. So the plane is on a marker exactly
 * when its section has just been scrolled to. A section too close to the page's end
 * to be scrolled to the top sits at the end of the runway.
 */
export function markerProgress(
  sectionTop: number,
  pageHeight: number,
  viewportHeight: number,
): number {
  return scrollProgress(sectionTop, pageHeight, viewportHeight);
}

export interface SectionSpan {
  /** Distance from the top of the page to the section's top edge. */
  top: number;
  /** Distance from the top of the page to the section's bottom edge. */
  bottom: number;
}

/**
 * The section crossing the viewport's middle, as an index, or -1 when there are no
 * sections. Between sections, or past either end, it is the nearest one.
 */
export function activeSectionIndex(
  sections: readonly SectionSpan[],
  scrollY: number,
  viewportHeight: number,
): number {
  const middle = scrollY + viewportHeight / 2;
  let nearest = -1;
  let nearestDistance = Infinity;
  for (const [index, { top, bottom }] of sections.entries()) {
    if (middle >= top && middle < bottom) return index;
    const distance = middle < top ? top - middle : middle - bottom;
    if (distance < nearestDistance) {
      nearest = index;
      nearestDistance = distance;
    }
  }
  return nearest;
}

/** How far into the take-off the page is: 0 up to 92% scroll, 1 at the bottom. */
export function takeoffProgress(progress: number): number {
  return clamp01((progress - TAKEOFF_START) / (1 - TAKEOFF_START));
}

export interface PlanePose {
  /** Offset along the track, in pixels from the track's start. */
  offset: number;
  /** Rotation in degrees: 0 on the ground, down to -12 in the climb. */
  tilt: number;
  /** 1 on the ground, growing as the plane climbs towards the viewer. */
  scale: number;
  opacity: number;
}

export interface PlaneInput {
  progress: number;
  /** Length of the track the plane travels on the ground. */
  trackLength: number;
  /** Extra distance that carries the plane out of view by the end of the take-off. */
  exitDistance: number;
  reducedMotion: boolean;
  /** With reduced motion: the active section's marker, where the plane rests. */
  restProgress: number;
}

/**
 * Where the plane is and how it is turned.
 * - On the ground its offset is `progress` of the track: position equals scroll progress.
 * - Past 92% it tilts to -12 degrees within the first quarter of the take-off, grows,
 *   and runs `exitDistance` beyond the track, out of view. It is a pure function of
 *   scroll, so scrolling back up plays it backwards.
 * - Reduced motion: it rests on the active section's marker (it jumps between
 *   markers), never tilts or grows, and the take-off is a fade.
 */
export function planePose({
  progress,
  trackLength,
  exitDistance,
  reducedMotion,
  restProgress,
}: PlaneInput): PlanePose {
  const takeoff = takeoffProgress(progress);
  if (reducedMotion) {
    return { offset: clamp01(restProgress) * trackLength, tilt: 0, scale: 1, opacity: 1 - takeoff };
  }
  return {
    offset: clamp01(progress) * trackLength + takeoff * exitDistance,
    tilt: takeoff === 0 ? 0 : TAKEOFF_TILT * clamp01(takeoff * 4),
    scale: 1 + 0.5 * takeoff,
    opacity: 1,
  };
}

/** Offset of the centre-line dashes for a scroll position: they pass under the plane and loop. */
export function dashOffset(scrollY: number, dashUnit: number): number {
  const within = ((scrollY % dashUnit) + dashUnit) % dashUnit;
  return within === 0 ? 0 : -within;
}

export interface BarPose {
  /** The bar's filled share, 0 to 1 (a `scaleX`). */
  fill: number;
  /** The plane's offset along the bar, in pixels. */
  offset: number;
  tilt: number;
  opacity: number;
}

/**
 * The mobile progress bar (FI-025). The bar's fill and the plane at its leading end
 * both follow scroll progress. Past 92% the plane lifts its nose -12 degrees and
 * runs `exitDistance` off the end; with reduced motion it stays level and fades.
 */
export function barPose({
  progress,
  trackLength,
  exitDistance,
  reducedMotion,
}: Omit<PlaneInput, "restProgress">): BarPose {
  const takeoff = takeoffProgress(progress);
  const fill = clamp01(progress);
  if (reducedMotion) {
    return { fill, offset: fill * trackLength, tilt: 0, opacity: 1 - takeoff };
  }
  return {
    fill,
    offset: fill * trackLength + takeoff * exitDistance,
    tilt: takeoff === 0 ? 0 : TAKEOFF_TILT * clamp01(takeoff * 4),
    opacity: 1,
  };
}
