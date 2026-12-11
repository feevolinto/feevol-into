/**
 * The intro's storage key and timings (FI-023). The attribute other components wait on
 * is in intro-state.ts.
 */

/** `localStorage` key: present once the intro has started on this browser. */
export const INTRO_STORAGE_KEY = "fi:intro-seen";

/**
 * The spec's beats, in seconds from the start of the intro.
 *   0.0-1.6  city view   the skyline fills the screen; the motto fades in over it
 *   1.6-3.0  zoom out    the camera scales from 3.2x to 1x; the cabin window appears
 *   3.0-4.6  take-off    pull back to the plane's exterior; it lifts off and climbs away
 *   4.6-5.0  arrival     the overlay fades out; the hero board starts its flicker
 */
export const INTRO_BEATS = { zoomOut: 1.6, takeoff: 3.0, arrival: 4.6, end: 5.0 } as const;

/** The camera's scale at the start of the zoom out (D-046). */
export const INTRO_ZOOM = 3.2;

/** Skip and Esc: the overlay is gone this many milliseconds later (the spec allows 200). */
export const INTRO_SKIP_FADE_MS = 150;

/**
 * The intro's clock starts when the page does, not when its code arrives, so the whole
 * thing is over 5.0s after the visitor first sees it. The first beat is a still view,
 * so joining it late costs nothing; but at most this much of it is given up, so a slow
 * connection still gets to see the skyline before the zoom.
 */
export const INTRO_MAX_HEAD_START_MS = 1000;
