"use client";

import { animate, type AnimationSequence } from "motion";
import { useEffect, useRef, useState } from "react";

import { CabinWindow } from "@/illustrations/CabinWindow";
import { PlaneExterior } from "@/illustrations/PlaneExterior";
import { Skyline } from "@/illustrations/Skyline";
import { ease } from "@/styles/motion";

import { INTRO_BEATS, INTRO_ZOOM } from "./intro-timing";
import styles from "./IntroSequence.module.css";

/**
 * The intro's animation (FI-023). Loaded only on a first visit, as its own chunk: it
 * is the one place the Motion library is used.
 *
 * One timeline, in seconds, following the spec's beats (INTRO_BEATS):
 *   0.0-1.6  The cabin view is scaled 3.2x about its centre, so the skyline fills the
 *            screen (D-046). Clouds and the far buildings drift. The motto fades in.
 *   1.6-3.0  The cabin scales to 1x: the skyline turns out to be the view through a
 *            cabin window. The motto fades out.
 *   3.0-3.8  Pull back: the cabin shrinks away and the aircraft's exterior scales
 *            down into place about its amber window, which sits at the screen's centre.
 *   3.8-4.6  Take-off: the aircraft lifts its nose 12 degrees about its main gear and
 *            climbs out of frame, up and to the right.
 * The overlay's fade from 4.6s belongs to IntroSequence.
 *
 * Only `transform` and `opacity` animate. The skyline follows `data-theme` by itself.
 */

type Bezier = [number, number, number, number];
const standard: Bezier = [...ease.standard];
const takeoff: Bezier = [...ease.takeoff];

export interface IntroPlayerProps {
  motto: string;
  /** When t = 0 was, on the `performance.now()` clock: the timeline joins in progress. */
  getOrigin: () => number;
  /** The intro has ended and the overlay is fading: hold the picture still. */
  paused: boolean;
}

/** The motto's SVG text, in viewBox units: font size, line height, average glyph width in em. */
const FONT_SIZE = 100;
const LINE_HEIGHT = 108;
const CHAR_WIDTH = 0.54;
/** The largest the letters get, in rem: on a wide screen, and on a narrow one. */
const MAX_FONT_REM = { wide: 5, narrow: 3.5 } as const;

/**
 * The motto's lines: one sentence per line on a wide screen, and wrapped to about nine
 * characters on a narrow one, so the letters stay large on a phone.
 */
export function mottoLines(motto: string, narrow: boolean): string[] {
  if (!narrow) return motto.split(/(?<=[.!?])\s+/).filter(Boolean);
  const lines: string[] = [];
  for (const word of motto.split(/\s+/).filter(Boolean)) {
    const last = lines.at(-1);
    if (last !== undefined && last.length + 1 + word.length <= 9) {
      lines[lines.length - 1] = `${last} ${word}`;
    } else {
      lines.push(word);
    }
  }
  return lines;
}

export default function IntroPlayer({ motto, getOrigin, paused }: IntroPlayerProps) {
  const scene = useRef<HTMLDivElement>(null);
  // This component only ever renders in the browser (it is loaded after hydration).
  const [narrow] = useState(() => typeof window !== "undefined" && window.innerWidth < 640);
  const lines = mottoLines(motto, narrow);
  const mottoWidth = Math.max(...lines.map((line) => line.length), 1) * FONT_SIZE * CHAR_WIDTH;
  const controls = useRef<ReturnType<typeof animate> | null>(null);

  useEffect(() => {
    const root = scene.current;
    if (!root) return;
    const part = (selector: string) => root.querySelector<HTMLElement | SVGElement>(selector);
    const cabin = part("[data-intro-cabin]");
    const mottoText = part("[data-intro-motto]");
    const exterior = part("[data-intro-exterior]");
    const planeDrawing = part("[data-intro-plane]");
    const plane = part('[data-part="plane"]');
    const clouds = part('[data-layer="clouds"]');
    const far = part('[data-layer="far"]');
    if (!cabin || !mottoText || !exterior || !planeDrawing || !plane) return;

    const { zoomOut, takeoff: liftOff, arrival } = INTRO_BEATS;
    const pullBack = 0.8;
    const sequence: AnimationSequence = [
      // City view: slow drift inside the window, for as long as the window is on screen.
      ...(clouds
        ? ([
            [
              clouds,
              { transform: ["translateX(0px)", "translateX(-70px)"] },
              { at: 0, duration: liftOff + pullBack, ease: "linear" },
            ],
          ] as AnimationSequence)
        : []),
      ...(far
        ? ([
            [
              far,
              { transform: ["translateX(0px)", "translateX(-24px)"] },
              { at: 0, duration: liftOff + pullBack, ease: "linear" },
            ],
          ] as AnimationSequence)
        : []),
      [mottoText, { opacity: [0, 1], y: [12, 0] }, { at: 0.2, duration: 0.6, ease: standard }],
      [mottoText, { opacity: [1, 0] }, { at: zoomOut - 0.1, duration: 0.5, ease: "linear" }],
      // Zoom out.
      [
        cabin,
        { scale: [INTRO_ZOOM, 1] },
        { at: zoomOut, duration: liftOff - zoomOut, ease: takeoff },
      ],
      // Pull back to the exterior.
      [cabin, { scale: [1, 0.08] }, { at: liftOff, duration: pullBack, ease: standard }],
      [cabin, { opacity: [1, 0] }, { at: liftOff + 0.1, duration: 0.4, ease: "linear" }],
      [exterior, { opacity: [0, 1] }, { at: liftOff, duration: 0.4, ease: "linear" }],
      [exterior, { scale: [9, 1] }, { at: liftOff, duration: pullBack, ease: standard }],
      // Take-off. The nose lifts about the main gear (the drawing's own transform origin).
      [
        plane,
        { transform: ["rotate(0deg)", "rotate(-12deg)"] },
        { at: liftOff + pullBack, duration: 0.35, ease: standard },
      ],
      [
        planeDrawing,
        { x: ["0vw", "70vw"], y: ["0vh", "-95vh"] },
        {
          at: liftOff + pullBack + 0.1,
          duration: arrival - liftOff - pullBack - 0.1,
          ease: takeoff,
        },
      ],
    ];

    const timeline = animate(sequence);
    timeline.time = Math.min(Math.max(0, (performance.now() - getOrigin()) / 1000), arrival);
    controls.current = timeline;
    return () => {
      timeline.stop();
      controls.current = null;
    };
  }, [getOrigin]);

  useEffect(() => {
    if (paused) controls.current?.pause();
  }, [paused]);

  return (
    <div ref={scene} className={styles.scene} aria-hidden="true" data-intro-scene="">
      <div
        className={styles.cabin}
        style={{ transform: `scale(${INTRO_ZOOM})` }}
        data-intro-cabin=""
      >
        <CabinWindow>
          <Skyline className="size-full" />
        </CabinWindow>
      </div>
      <div className={styles.exterior} style={{ opacity: 0 }} data-intro-exterior="">
        <div className={styles.ground} />
        <div className={styles.plane} data-intro-plane="">
          <PlaneExterior className="w-full" />
        </div>
      </div>
      {/*
        The motto is drawn as SVG text on purpose. As an HTML paragraph it would be the
        largest text on the page, and the browser would report it as the Largest
        Contentful Paint, late and in place of the hero. SVG text is not counted.
        Screen readers get the motto as the overlay's name (IntroSequence).
      */}
      <svg
        className={`${styles.motto} fill-ink font-sans font-medium`}
        viewBox={`0 0 ${mottoWidth} ${lines.length * LINE_HEIGHT}`}
        // As wide as it takes to draw the letters at display size, or the screen if narrower.
        style={{
          opacity: 0,
          maxWidth: `${(mottoWidth / FONT_SIZE) * MAX_FONT_REM[narrow ? "narrow" : "wide"]}rem`,
        }}
        data-intro-motto=""
      >
        {lines.map((line, index) => (
          <text
            key={index}
            x="50%"
            y={(index + 0.78) * LINE_HEIGHT}
            textAnchor="middle"
            fontSize={FONT_SIZE}
            letterSpacing="-0.02em"
          >
            {line}
          </text>
        ))}
      </svg>
    </div>
  );
}
