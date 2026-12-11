import { ease } from "@/styles/motion";

import { INTRO_BEATS, INTRO_ZOOM } from "./intro-timing";

/**
 * The intro's movement (FI-023), on the Web Animations API: no animation library. The
 * picture itself, and its first frame, is server-rendered (IntroScene); this adds
 * the timeline on top. IntroSequence loads it only when the intro plays.
 *
 * One timeline, in seconds, following the spec's beats (INTRO_BEATS):
 *   0.0-1.6  City view: the cabin is at 3.2x, so the skyline fills the screen (D-046).
 *            Clouds and the far buildings drift. The motto is up from the first frame.
 *   1.6-3.0  Zoom out: the cabin scales to 1x about its centre, and the skyline turns
 *            out to be the view through a cabin window. The motto fades out.
 *   3.0-3.8  Pull back: the aircraft's exterior appears behind the cabin, the cabin
 *            wall fades, and the cabin window shrinks onto the amber window while the
 *            exterior scales down into place about it. The window then fades, leaving
 *            the amber one.
 *   3.8-4.6  Take-off: the aircraft lifts its nose 12 degrees about its main gear and
 *            climbs out of frame, up and to the right, accelerating.
 * The overlay's fade from 4.6s belongs to IntroSequence.
 *
 * Only `transform` and `opacity` animate.
 */

/** The exterior's scale at the start of the pull-back. */
const EXTERIOR_START_SCALE = 9;
/** The amber window's width as a share of the aircraft drawing's (14 of 1200 units). */
const AMBER_WINDOW_SHARE = 14 / 1200;
const PULL_BACK = 0.8;

const bezier = ([a, b, c, d]: readonly number[]) => `cubic-bezier(${a}, ${b}, ${c}, ${d})`;
const STANDARD = bezier(ease.standard);
const TAKEOFF = bezier(ease.takeoff);
/** The climb speeds up as it goes, so the aircraft is leaving the frame as the fade starts. */
const CLIMB = "cubic-bezier(0.55, 0.055, 0.675, 0.19)";

export interface IntroTimeline {
  pause(): void;
}

/**
 * Starts the intro's movement in `scene`, joining it `elapsedMs` in (the page may have
 * been showing the first frame for a while before this code arrived).
 */
export function playIntro(scene: HTMLElement, elapsedMs: number): IntroTimeline {
  const one = (selector: string) => scene.querySelector<HTMLElement>(selector);
  const all = (selector: string) => Array.from(scene.querySelectorAll<HTMLElement>(selector));
  const cabin = one("[data-intro-cabin]");
  const exterior = one("[data-intro-exterior]");
  const planeDrawing = one("[data-intro-plane]");
  const plane = one('[data-intro-plane] [data-part="plane"]');
  const pane = one('[data-intro-cabin] [data-part="window"]');

  const animations: Animation[] = [];
  /** One step of the timeline: `at` and `duration` in seconds. */
  const step = (
    elements: Element[],
    keyframes: Keyframe[],
    at: number,
    duration: number,
    easing = "linear",
    // A property's first step also holds its start before it begins; later steps
    // only hold their end, so they never cover an earlier step on the same property.
    fill: FillMode = "forwards",
  ) => {
    for (const element of elements) {
      animations.push(
        element.animate(keyframes, {
          delay: at * 1000,
          duration: duration * 1000,
          easing,
          fill,
        }),
      );
    }
  };

  const { zoomOut, takeoff: liftOff, arrival } = INTRO_BEATS;

  // The pull-back's geometry, read before anything moves. The cabin window ends at the
  // amber window's size, centred on it (the anchor).
  const planeWidth = planeDrawing?.offsetWidth ?? 0;
  const paneWidth = pane?.offsetWidth ?? 0;
  const endScale =
    planeWidth > 0 && paneWidth > 0 ? (planeWidth * AMBER_WINDOW_SHARE) / paneWidth : 0.08;
  const anchorX = planeDrawing
    ? planeDrawing.offsetLeft + planeWidth * 0.5825 - scene.clientWidth / 2
    : 0;

  // City view: slow drift inside the window, for as long as the window is on screen.
  step(
    all('[data-layer="clouds"]'),
    [{ transform: "translateX(0px)" }, { transform: "translateX(-70px)" }],
    0,
    liftOff + PULL_BACK,
    "linear",
    "both",
  );
  step(
    all('[data-layer="far"]'),
    [{ transform: "translateX(0px)" }, { transform: "translateX(-24px)" }],
    0,
    liftOff + PULL_BACK,
    "linear",
    "both",
  );
  step(all("[data-intro-motto]"), [{ opacity: 1 }, { opacity: 0 }], zoomOut - 0.1, 0.5);

  if (cabin) {
    // Zoom out, about the centre.
    step(
      [cabin],
      [{ transform: `scale(${INTRO_ZOOM})` }, { transform: "scale(1)" }],
      zoomOut,
      liftOff - zoomOut,
      TAKEOFF,
      "both",
    );
    // Pull back. Translating by (1 - scale) of the anchor's offset makes this a scale
    // about the anchor; at scale 1 the two origins agree, so nothing jumps.
    step(
      [cabin],
      [
        { transform: "translateX(0px) scale(1)" },
        { transform: `translateX(${anchorX * (1 - endScale)}px) scale(${endScale})` },
      ],
      liftOff,
      PULL_BACK,
      STANDARD,
    );
    step([cabin], [{ opacity: 1 }, { opacity: 0 }], liftOff + PULL_BACK - 0.15, 0.15);
  }
  // The cabin wall, and the frame's long shadow on it, go first: gone before the window
  // starts to shrink, so the wall's edges never show. The exterior is already there
  // behind it.
  step(
    all('[data-intro-wall], [data-intro-cabin] [data-part="wall-panel"]'),
    [{ opacity: 1 }, { opacity: 0 }],
    liftOff - 0.3,
    0.25,
  );
  step(all('[data-intro-cabin] [data-part="frame-shadow"]'), [{ opacity: 0 }], liftOff - 0.3, 0.25);

  if (exterior) {
    step([exterior], [{ opacity: 0 }, { opacity: 1 }], liftOff - 0.35, 0.1);
    step(
      [exterior],
      [{ transform: `scale(${EXTERIOR_START_SCALE})` }, { transform: "scale(1)" }],
      liftOff,
      PULL_BACK,
      STANDARD,
      "both",
    );
  }
  // Take-off. The nose lifts about the main gear (the drawing's own transform origin).
  if (plane) {
    step(
      [plane],
      [{ transform: "rotate(0deg)" }, { transform: "rotate(-12deg)" }],
      liftOff + PULL_BACK,
      0.35,
      STANDARD,
    );
  }
  if (planeDrawing) {
    step(
      [planeDrawing],
      [{ transform: "translate(0vw, 0vh)" }, { transform: "translate(95vw, -130vh)" }],
      liftOff + PULL_BACK + 0.1,
      arrival - liftOff - PULL_BACK - 0.1,
      CLIMB,
    );
  }

  const joined = Math.min(Math.max(0, elapsedMs), arrival * 1000);
  for (const animation of animations) animation.currentTime = joined;

  return {
    pause() {
      for (const animation of animations) animation.pause();
    },
  };
}
