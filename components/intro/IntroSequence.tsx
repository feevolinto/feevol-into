"use client";

import {
  type CSSProperties,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { sectionHeadingId } from "@/components/layout/section-contract";
import { buttonClassName } from "@/components/ui/Button";

import { INTRO_ATTRIBUTE, INTRO_PLAYING } from "./intro-state";
import type { IntroTimeline } from "./intro-timeline";
import {
  INTRO_BEATS,
  INTRO_CLOCK_LEAD_MS,
  INTRO_MAX_HEAD_START_MS,
  INTRO_SKIP_FADE_MS,
} from "./intro-timing";
import styles from "./IntroSequence.module.css";

/**
 * IntroSequence (FI-023): the intro on every home page load, a fixed overlay above the hero. One of
 * the spec's five client islands. It mounts first in <body>, before the skip link.
 *
 * The overlay and the scene's first frame (IntroScene, a Server Component passed in
 * as `scene`) are in the page's HTML for every visitor, hidden. The pre-paint script
 * (intro-script.tsx) decides whether the intro plays; if it does, the overlay shows
 * the first frame from the first paint, the skyline and the motto included. When this
 * component hydrates it loads the movement (intro-timeline.ts, on the Web Animations
 * API) as a small separate chunk. A visitor who doesn't get the intro never downloads it.
 *
 * While it plays
 * - "Skip intro" is the first focusable element (D-011) and the rest of the page is
 *   inert. The button and Esc both end the intro at once.
 * - This component owns the clock, which starts at the first contentful paint, when
 *   the first frame appeared: it ends the intro 4.6s after that whether or not the
 *   movement ever arrived, so a failed download cannot leave the page covered.
 *
 * Ending (naturally, by the button, or by Esc)
 * - `data-intro` is removed from <html>, which starts the hero board's flip.
 * - The overlay fades out: 400ms at the natural end (the spec's 4.6-5.0s beat), 150ms
 *   when skipped.
 * - Focus moves to the hero heading.
 *
 * The hero is server-rendered underneath all along, so content, SEO and LCP never wait
 * for the intro.
 */

const isArmed = () => document.documentElement.getAttribute(INTRO_ATTRIBUTE) === INTRO_PLAYING;
const neverChanges = () => () => {};
const notOnServer = () => false;

export interface IntroSequenceProps {
  /** `site.motto`, shown over the skyline. */
  motto: string;
  /** `site.intro.skip`, the button's label. */
  skipLabel: string;
  /** The picture, server-rendered: `<IntroScene />`. */
  scene?: ReactNode;
}

/**
 * When the intro's t = 0 was, on the `performance.now()` clock: the first contentful
 * paint, when the first frame appeared, less INTRO_CLOCK_LEAD_MS. Without paint
 * timing, now, less at most INTRO_MAX_HEAD_START_MS.
 */
function introOrigin(now: number): number {
  const paint =
    typeof performance.getEntriesByName === "function"
      ? performance.getEntriesByName("first-contentful-paint")[0]?.startTime
      : undefined;
  return paint !== undefined && paint <= now
    ? Math.max(0, paint - INTRO_CLOCK_LEAD_MS)
    : now - Math.min(now, INTRO_MAX_HEAD_START_MS);
}

export function IntroSequence({ motto, skipLabel, scene }: IntroSequenceProps) {
  // True only on a visit the pre-paint script chose, and only until the intro ends.
  const armed = useSyncExternalStore(neverChanges, isArmed, notOnServer);
  const [phase, setPhase] = useState<"play" | "leaving" | "done">("play");
  const [fadeMs, setFadeMs] = useState(0);
  const overlay = useRef<HTMLDivElement>(null);
  /** When the intro's t = 0 was, on the `performance.now()` clock. */
  const origin = useRef(0);
  const timeline = useRef<IntroTimeline | null>(null);
  const playing = armed && phase === "play";

  const end = useCallback((skipped: boolean) => {
    const root = document.documentElement;
    const element = overlay.current;
    if (root.getAttribute(INTRO_ATTRIBUTE) !== INTRO_PLAYING) return;
    const fade = skipped
      ? INTRO_SKIP_FADE_MS
      : Math.round((INTRO_BEATS.end - INTRO_BEATS.arrival) * 1000);

    // Skipping always moves focus to the hero heading. At the natural end it moves only
    // if focus was inside the overlay (on the button); a visitor who has not touched
    // the keyboard is not shown a focus ring they did not ask for.
    const focusWasInside = element?.contains(document.activeElement) ?? false;

    // The class goes on by hand, in the same frame the attribute comes off. Waiting
    // for React to render it would leave one frame with neither, and the overlay
    // would blink out before fading.
    element?.style.setProperty("--intro-fade", `${fade}ms`);
    if (styles.leaving) element?.classList.add(styles.leaving);
    root.removeAttribute(INTRO_ATTRIBUTE);
    timeline.current?.pause();
    setInert(element, false);
    setFadeMs(fade);
    setPhase("leaving");
    window.setTimeout(() => setPhase("done"), fade);

    if (skipped || focusWasInside) {
      const heading = document.getElementById(sectionHeadingId("home"));
      (heading ?? document.querySelector<HTMLElement>("main"))?.focus({ preventScroll: true });
    }
  }, []);

  useEffect(() => {
    if (!playing) return;
    const element = overlay.current;
    const now = performance.now();
    origin.current = introOrigin(now);

    setInert(element, true);
    const timer = window.setTimeout(
      () => end(false),
      Math.max(0, origin.current + INTRO_BEATS.arrival * 1000 - now),
    );
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") end(true);
    };
    const block = (event: Event) => event.preventDefault();
    window.addEventListener("keydown", onKey);
    let live = true;
    import("./intro-timeline")
      .then(({ playIntro }) => {
        const picture = element?.querySelector<HTMLElement>("[data-intro-scene]");
        if (!live || !picture || !isArmed()) return;
        timeline.current = playIntro(picture, performance.now() - origin.current);
      })
      // Without the movement the first frame stays up until the clock ends the intro.
      .catch(() => {});
    element?.addEventListener("wheel", block, { passive: false });
    element?.addEventListener("touchmove", block, { passive: false });
    return () => {
      live = false;
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
      element?.removeEventListener("wheel", block);
      element?.removeEventListener("touchmove", block);
    };
  }, [playing, end]);

  const shown = playing || phase === "leaving";

  return (
    <div
      ref={overlay}
      className={phase === "leaving" ? `${styles.overlay} ${styles.leaving}` : styles.overlay}
      style={{ "--intro-fade": `${fadeMs}ms` } as CSSProperties}
      data-intro-overlay={shown ? phase : "idle"}
      // While it shows it is a modal dialog named by the motto; the picture is decoration.
      role={shown ? "dialog" : undefined}
      aria-modal={shown ? true : undefined}
      aria-label={shown ? motto : undefined}
    >
      {shown ? (
        <button
          type="button"
          className={`${styles.skip} ${buttonClassName("secondary", "sm")}`}
          onClick={() => end(true)}
        >
          {skipLabel}
        </button>
      ) : null}
      {/* Always in the HTML, so the first frame paints with the page; CSS hides it
          unless the intro plays. */}
      {scene}
    </div>
  );
}

/** Makes everything in <body> except the overlay inert, or lifts that again. */
function setInert(overlay: HTMLElement | null, inert: boolean) {
  for (const sibling of overlay?.parentElement?.children ?? []) {
    if (sibling !== overlay && sibling instanceof HTMLElement) sibling.inert = inert;
  }
}
