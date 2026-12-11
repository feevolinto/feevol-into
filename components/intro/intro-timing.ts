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
 *   4.6-5.0  arrival     the overlay fades out; the hero board starts its flip
 */
export const INTRO_BEATS = { zoomOut: 1.6, takeoff: 3.0, arrival: 4.6, end: 5.0 } as const;

/** The camera's scale at the start of the zoom out (D-046). */
export const INTRO_ZOOM = 3.2;

/** Skip and Esc: the overlay is gone this many milliseconds later (the spec allows 200). */
export const INTRO_SKIP_FADE_MS = 150;

/**
 * The intro's clock starts at the first contentful paint, when its first frame (in the
 * server HTML) appeared, so the whole thing is over 5.0s after the visitor first sees
 * it. Where paint timing is missing, the clock starts this much before the code ran
 * at most.
 */
export const INTRO_MAX_HEAD_START_MS = 1000;

/**
 * The clock runs this far ahead of the first contentful paint, so timer and frame
 * jitter cannot push the end of the fade past 5.0s after the visitor first saw it.
 */
export const INTRO_CLOCK_LEAD_MS = 150;
