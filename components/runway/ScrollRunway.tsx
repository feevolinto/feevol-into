"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { RunwayPlane } from "@/illustrations/RunwayPlane";
import { RUNWAY_DASH_UNIT, RunwayStrip } from "@/illustrations/RunwayStrip";

import {
  activeSectionIndex,
  barPose,
  dashOffset,
  markerProgress,
  planePose,
  scrollProgress,
  type SectionSpan,
} from "./runway-math";
import { useReducedMotion } from "./useReducedMotion";

/**
 * ScrollRunway (FI-024, FI-025): the fixed runway in the left gutter from 1024px up,
 * and a 3px progress bar along the top edge below that. One of the spec's five client
 * islands.
 *
 * Desktop
 * - The plane's place on the track is the page's scroll progress, and the centre-line
 *   dashes pass under it. Past 92% it tilts -12 degrees and climbs out of view;
 *   scrolling back reverses it, because the pose is a function of scroll alone.
 * - One marker per `section[data-runway-label]` inside <main>, read from the page, so
 *   it works for the home page's six sections and for a case study's own sections
 *   without knowing either. A marker sits where the plane is when its section has
 *   just been scrolled to. They are measured again when the window or the page
 *   changes size and when the route changes.
 * - Markers are buttons in a <nav>. Each one's text is its section's dual label
 *   ("FLIGHT LOG / Work"), shown as a tooltip on hover and on keyboard focus. The
 *   marker of the section crossing the middle of the viewport is lit amber, larger,
 *   and carries `aria-current`. Clicking one scrolls to the section and moves focus
 *   to its heading.
 * - Reduced motion: the plane rests on the active marker (it jumps between markers),
 *   the take-off is a fade, and scrolling to a section is instant (the site's CSS
 *   turns smooth scrolling off).
 *
 * Mobile and tablet (below 1024px): a 3px bar fixed to the top edge fills with scroll
 * progress, with a small plane at its leading end. No markers, nothing focusable,
 * and it takes no pointer events, so it never gets in the way of the header or the
 * skip link under it. Past 92% the plane lifts its nose and leaves; with reduced
 * motion it stays level and fades.
 *
 * Motion is written straight to `transform` and `opacity` from one
 * requestAnimationFrame per scroll event: no animation library, and no React render
 * while scrolling unless the active section changes.
 */

/** The track: where the plane's centre can be, inside the fixed strip (px). */
const TRACK_TOP = 96;
const TRACK_BOTTOM = 40;
const PLANE_SIZE = 32;
/** How far past the end of the track the take-off carries the plane: out of view. */
const EXIT_DISTANCE = TRACK_BOTTOM + PLANE_SIZE * 2;

/** The small plane on the mobile bar (px). */
const BAR_PLANE_SIZE = 16;

interface Marker {
  id: string;
  label: string;
  headingId: string;
  /** Position along the track, 0 to 1. */
  progress: number;
}

function readSections(): { markers: Marker[]; spans: SectionSpan[] } {
  const pageHeight = document.documentElement.scrollHeight;
  const markers: Marker[] = [];
  const spans: SectionSpan[] = [];
  for (const section of document.querySelectorAll<HTMLElement>("main section[data-runway-label]")) {
    if (!section.id) continue;
    const box = section.getBoundingClientRect();
    const top = box.top + window.scrollY;
    spans.push({ top, bottom: top + box.height });
    markers.push({
      id: section.id,
      label: section.dataset.runwayLabel ?? "",
      // The shell contract: a section is labelled by its heading, "<id>-heading".
      headingId: section.getAttribute("aria-labelledby") ?? `${section.id}-heading`,
      progress: markerProgress(top, pageHeight, window.innerHeight),
    });
  }
  return { markers, spans };
}

const sameMarkers = (a: readonly Marker[], b: readonly Marker[]) =>
  a.length === b.length &&
  a.every((marker, i) => {
    const other = b[i];
    return (
      other !== undefined &&
      marker.id === other.id &&
      marker.label === other.label &&
      Math.abs(marker.progress - other.progress) < 0.0005
    );
  });

export function ScrollRunway({
  label,
}: {
  /** `aria-label` of the <nav>, from content. */ label: string;
}) {
  const [markers, setMarkers] = useState<Marker[]>([]);
  const [active, setActive] = useState(-1);
  const reducedMotion = useReducedMotion();
  const pathname = usePathname();

  const root = useRef<HTMLDivElement>(null);
  const plane = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const strip = root.current;
    const planeElement = plane.current;
    if (!strip || !planeElement) return;
    const dashes = strip.querySelector<SVGGElement>('[data-part="dashes"]');

    let layout = readSections();
    let frame = 0;

    const draw = () => {
      frame = 0;
      const progress = scrollProgress(
        window.scrollY,
        document.documentElement.scrollHeight,
        window.innerHeight,
      );
      const current = activeSectionIndex(layout.spans, window.scrollY, window.innerHeight);
      setActive(current);

      const pose = planePose({
        progress,
        trackLength: Math.max(0, strip.clientHeight - TRACK_TOP - TRACK_BOTTOM),
        exitDistance: EXIT_DISTANCE,
        reducedMotion,
        restProgress: layout.markers[current]?.progress ?? 0,
      });
      planeElement.style.transform = `translateY(${pose.offset}px) rotate(${pose.tilt}deg) scale(${pose.scale})`;
      planeElement.style.opacity = String(pose.opacity);
      if (dashes) {
        dashes.style.transform = `translateY(${dashOffset(window.scrollY, RUNWAY_DASH_UNIT)}px)`;
      }
      strip.dataset.progress = progress.toFixed(4);

      const barElement = bar.current;
      const fill = barElement?.querySelector<HTMLElement>("[data-runway-fill]");
      const barPlane = barElement?.querySelector<HTMLElement>("[data-runway-bar-plane]");
      if (barElement && fill && barPlane) {
        const mobile = barPose({
          progress,
          trackLength: Math.max(0, barElement.clientWidth - BAR_PLANE_SIZE),
          exitDistance: BAR_PLANE_SIZE * 2,
          reducedMotion,
        });
        fill.style.transform = `scaleX(${mobile.fill})`;
        barPlane.style.transform = `translateX(${mobile.offset}px) rotate(${mobile.tilt}deg)`;
        barPlane.style.opacity = String(mobile.opacity);
        barElement.dataset.progress = progress.toFixed(4);
      }
    };

    const schedule = () => {
      if (frame === 0) frame = window.requestAnimationFrame(draw);
    };
    const measure = () => {
      layout = readSections();
      setMarkers((previous) => (sameMarkers(previous, layout.markers) ? previous : layout.markers));
      schedule();
    };

    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure);
    // The page grows and shrinks without a window resize: fonts, photos, the theme.
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(measure) : undefined;
    observer?.observe(document.body);

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measure);
      observer?.disconnect();
      if (frame !== 0) window.cancelAnimationFrame(frame);
    };
  }, [pathname, reducedMotion]);

  const goTo = (marker: Marker) => {
    // Smooth or instant is the page's `scroll-behavior`, which follows reduced motion.
    document.getElementById(marker.id)?.scrollIntoView();
    document.getElementById(marker.headingId)?.focus({ preventScroll: true });
  };

  return (
    <>
      <div
        ref={bar}
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] bg-border lg:hidden"
        data-runway="mobile"
      >
        <div
          className="h-full origin-left bg-brand will-change-transform"
          // Inline, not a Tailwind scale class: Tailwind's `scale` property would
          // multiply with the `transform` written on scroll and pin the bar at zero.
          style={{ transform: "scaleX(0)" }}
          data-runway-fill=""
        />
        <div
          className="absolute top-0 left-0 size-4 will-change-transform"
          data-runway-bar-plane=""
        >
          <RunwayPlane heading="right" tone="brand" shadow={false} className="size-4" />
        </div>
      </div>
      <div
        ref={root}
        className="fixed inset-y-0 left-2 z-10 hidden w-14 lg:block"
        data-runway="desktop"
      >
        <RunwayStrip />
        <div
          ref={plane}
          className="pointer-events-none absolute left-1/2 z-10 -ml-4 size-8 will-change-transform"
          style={{ top: TRACK_TOP - PLANE_SIZE / 2 }}
          data-runway-plane=""
        >
          <RunwayPlane heading="down" className="size-8" />
        </div>
        {markers.length > 0 ? (
          <nav
            aria-label={label}
            className="absolute inset-x-0"
            style={{ top: TRACK_TOP, bottom: TRACK_BOTTOM }}
          >
            <ul>
              {markers.map((marker, index) => {
                const current = index === active;
                return (
                  <li
                    key={marker.id}
                    className="absolute left-1/2"
                    style={{ top: `${marker.progress * 100}%` }}
                  >
                    <button
                      type="button"
                      className="group absolute grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-pill"
                      aria-current={current ? "true" : undefined}
                      onClick={() => goTo(marker)}
                      data-runway-marker={marker.id}
                    >
                      <span
                        aria-hidden="true"
                        className={`block size-2.5 rounded-pill transition-[scale,opacity] duration-fast ease-standard ${
                          current ? "scale-150 bg-accent" : "bg-(--illo-runway-mark) opacity-70"
                        }`}
                      />
                      <span className="pointer-events-none absolute left-full ml-5 rounded-control bg-surface px-2 py-1 label-mono whitespace-nowrap text-ink opacity-0 shadow-card transition-opacity duration-fast ease-standard group-hover:opacity-100 group-focus-visible:opacity-100">
                        {marker.label}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        ) : null}
      </div>
    </>
  );
}
