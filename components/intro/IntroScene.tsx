import type { CSSProperties } from "react";

import { CabinWindow } from "@/illustrations/CabinWindow";
import { PlaneExterior } from "@/illustrations/PlaneExterior";
import { Skyline } from "@/illustrations/Skyline";

import { INTRO_ZOOM } from "./intro-timing";
import styles from "./IntroSequence.module.css";

/**
 * The intro's picture (FI-023), as a Server Component: its first frame is in the page's
 * HTML, so it paints with the page and the first beat is never a blank sky. The
 * overlay shows it only while <html> carries `data-intro="playing"`; otherwise it is
 * `display: none` and costs nothing but its markup. The movement is added on top by
 * intro-timeline.ts, which IntroSequence loads only when the intro plays.
 *
 * The first frame is the city view: the cabin scaled 3.2x about its centre, so the
 * skyline fills the screen (D-046), with the motto over it. The aircraft's exterior
 * is there too, transparent, for the pull-back.
 *
 * The motto is drawn twice, one sentence per line for wide screens and in short lines
 * for narrow ones; CSS shows one. It is SVG text, decoration for sighted visitors:
 * screen readers get the motto as the overlay's name (IntroSequence).
 */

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

function Motto({ motto, narrow }: { motto: string; narrow: boolean }) {
  const lines = mottoLines(motto, narrow);
  const width = Math.max(...lines.map((line) => line.length), 1) * FONT_SIZE * CHAR_WIDTH;
  return (
    <svg
      className={`${styles.motto} ${narrow ? styles.narrow : styles.wide} fill-ink font-sans font-medium`}
      viewBox={`0 0 ${width} ${lines.length * LINE_HEIGHT}`}
      // As wide as it takes to draw the letters at display size, or the screen if narrower.
      style={{ maxWidth: `${(width / FONT_SIZE) * MAX_FONT_REM[narrow ? "narrow" : "wide"]}rem` }}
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
  );
}

export function IntroScene({ motto }: { motto: string }) {
  return (
    <div className={styles.scene} aria-hidden="true" data-intro-scene="">
      {/* Behind the cabin: the cabin window shrinks onto the aircraft's amber window. */}
      <div className={styles.exterior} style={{ opacity: 0 }} data-intro-exterior="">
        <div className={styles.ground} />
        <div className={styles.plane} data-intro-plane="">
          <PlaneExterior className="w-full" />
        </div>
      </div>
      <div
        className={styles.cabin}
        style={{ transform: `scale(${INTRO_ZOOM})` } as CSSProperties}
        data-intro-cabin=""
      >
        <div className={styles.wall} data-intro-wall="" />
        <CabinWindow>
          <Skyline className="size-full" />
        </CabinWindow>
      </div>
      <Motto motto={motto} narrow={false} />
      <Motto motto={motto} narrow />
    </div>
  );
}
