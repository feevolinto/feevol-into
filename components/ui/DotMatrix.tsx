import { type CSSProperties, useId } from "react";

import { GLYPH_COLS, GLYPH_ROWS, litCells, toGlyphText } from "@/lib/glyphs";

import styles from "./DotMatrix.module.css";

/**
 * DotMatrix (FI-012): text drawn as lit dots on a 5x7 grid, like a departure board.
 *
 * Accessibility: the SVG is `aria-hidden` and the same text sits beside it as
 * visually hidden real text. Pass `label` to change that text, or `label={null}`
 * when the parent already provides the real text (the hero's <h1>, for example).
 *
 * Sizing: the grid is one column per dot, six columns per character (five dots and
 * a one-dot gap) and seven rows. N characters are (6N - 1) dots wide and 7 dots
 * tall. A dot cell is `--dot-pitch` wide:
 *   sm  0.25rem (4px)  -> 28px tall,  N characters = (6N - 1) x 4px
 *   lg  1rem   (16px)  -> 112px tall, N characters = (6N - 1) x 16px
 * The element never grows past its container (`max-width: 100%`) and keeps its
 * aspect ratio, so a wide row scales down on small screens. To set another size,
 * put `--dot-pitch` on the element or any ancestor, e.g. `className="[--dot-pitch:0.75rem]"`.
 *
 * `cols` pads the row with blank characters to a fixed width, so a row whose text
 * changes (the role rotator) never changes size. Longer text still grows the row.
 *
 * Animation runs once when the element mounts, by CSS only, and is skipped with
 * reduced motion. To replay it for new text, remount with `key={text}`.
 *   flicker  glyphs blink on in a scattered order (about 0.9s in total)
 *   flip     glyphs open one after another, left to right (about 0.6s in total)
 *
 * The component draws dots only. The dark board behind them is the parent's job
 * (`bg-board`). It has no state or effects, so it works in Server and Client
 * Components alike.
 */

export type DotMatrixSize = "sm" | "lg";
export type DotMatrixColor = "accent" | "ink" | "ink-muted" | "surface";
export type DotMatrixAnimate = "flicker" | "flip" | "none";

export interface DotMatrixProps {
  text: string;
  size?: DotMatrixSize;
  /** Colour of lit dots. Amber (`accent`) is for dark boards only. */
  color?: DotMatrixColor;
  animate?: DotMatrixAnimate;
  /** Minimum row width in characters; shorter text is padded on the right. */
  cols?: number;
  /** Draw the unlit dots of the grid. Default true. */
  offDots?: boolean;
  /** Visually hidden text. Defaults to `text`; `null` renders none. */
  label?: string | null;
  className?: string;
}

/** Dot radius as a share of one grid cell. */
const DOT_RADIUS = 0.36;
/**
 * Unlit dots. At `lg` they are the same size as lit ones. At `sm` the dots are only a
 * few pixels apart, where full-size unlit dots merge into a grey haze behind the text,
 * so they are drawn at 60% of the size: the grid still shows, the text stays crisp.
 */
const OFF_DOT_RADIUS: Record<DotMatrixSize, number> = { sm: 0.22, lg: DOT_RADIUS };
/** Columns per character: the glyph plus a one-dot gap. */
const CHAR_PITCH = GLYPH_COLS + 1;

const DEFAULT_PITCH: Record<DotMatrixSize, string> = { sm: "0.25rem", lg: "1rem" };

const LIT_CLASS: Record<DotMatrixColor, string> = {
  accent: "stroke-accent",
  ink: "stroke-ink",
  "ink-muted": "stroke-ink-muted",
  surface: "stroke-surface",
};

/** Total grid columns for a row of `chars` characters. */
export function dotMatrixColumns(chars: number): number {
  return Math.max(chars, 1) * CHAR_PITCH - 1;
}

/**
 * A zero-length line with a round cap draws one round dot, which keeps the markup
 * to a few bytes per dot.
 */
function glyphPath(cells: [number, number][], offset: number): string {
  return cells.map(([x, y]) => `M${offset + x + 0.5} ${y + 0.5}h0`).join("");
}

function animationDelay(animate: DotMatrixAnimate, index: number, count: number): number {
  if (animate === "flicker") return ((index * 137) % 9) * 50;
  if (animate === "flip") return Math.round(index * Math.min(25, 300 / count));
  return 0;
}

export function DotMatrix({
  text,
  size = "sm",
  color = "accent",
  animate = "none",
  cols,
  offDots = true,
  label,
  className,
}: DotMatrixProps) {
  const patternId = useId();
  const chars = toGlyphText(text);
  const columns = dotMatrixColumns(Math.max(chars.length, cols ?? 0));
  const hiddenText = label === undefined ? text : label;
  const animationClass =
    animate === "flicker" ? styles.flicker : animate === "flip" ? styles.flip : undefined;

  return (
    <span
      className={["relative inline-block max-w-full align-top", className]
        .filter(Boolean)
        .join(" ")}
      style={{ width: `calc(${columns} * var(--dot-pitch, ${DEFAULT_PITCH[size]}))` }}
      data-dot-matrix={size}
    >
      <svg
        className="block h-auto w-full"
        viewBox={`0 0 ${columns} ${GLYPH_ROWS}`}
        fill="none"
        strokeWidth={DOT_RADIUS * 2}
        strokeLinecap="round"
        aria-hidden="true"
        focusable="false"
      >
        {offDots ? (
          <>
            <defs>
              <pattern id={patternId} width="1" height="1" patternUnits="userSpaceOnUse">
                <path
                  d="M0.5 0.5h0"
                  className="stroke-board-dot-off"
                  strokeWidth={OFF_DOT_RADIUS[size] * 2}
                />
              </pattern>
            </defs>
            <rect width={columns} height={GLYPH_ROWS} fill={`url(#${patternId})`} stroke="none" />
          </>
        ) : null}
        <g className={LIT_CLASS[color]}>
          {chars.map((char, index) => {
            const cells = litCells(char);
            if (cells.length === 0) return null;
            const style: CSSProperties | undefined = animationClass
              ? { animationDelay: `${animationDelay(animate, index, chars.length)}ms` }
              : undefined;
            return (
              <path
                key={index}
                d={glyphPath(cells, index * CHAR_PITCH)}
                className={[styles.glyph, animationClass].filter(Boolean).join(" ")}
                style={style}
              />
            );
          })}
        </g>
      </svg>
      {hiddenText === null ? null : <span className="visually-hidden">{hiddenText}</span>}
    </span>
  );
}
