import type { CSSProperties } from "react";

import { type GlyphChar, toGlyphText } from "@/lib/glyphs";

import styles from "./SplitFlap.module.css";

/**
 * SplitFlap: a row of airport split-flap tiles, one per character, that flip through
 * a few characters and settle on the text. Original work: plain CSS tiles and the
 * site's own mono typeface.
 *
 * Accessibility: the tiles are `aria-hidden` and the same text sits beside them as
 * visually hidden real text. Pass `label` to change it, or `label={null}` when the
 * parent already provides the real text (the hero's <h1>).
 *
 * Characters: the same set as DotMatrix (A-Z, 0-9, `! ' & , . - / ·`, space). Text is
 * upper-cased; anything else becomes a blank tile. A space is a blank tile.
 *
 * Sizing: the row is `cols` tiles wide (default: the text's length; shorter text is
 * padded on the right with blank tiles). It fills its parent's width up to
 * `cols x --flap-size` (default 5rem a tile, gap included) and scales down as one
 * piece, so give the parent a definite width. A tile is 5:7. Its height is therefore
 * 1.29 times one tile pitch, known before anything loads: nothing shifts.
 *   cols 7 in a 560px column -> 80px pitch, tiles 74 x 103
 *   cols 7 in a 240px column (a 320px phone) -> 34px pitch, tiles 32 x 44
 * To change the largest size set `--flap-size` on the element or an ancestor.
 *
 * Animation: CSS only, once, on mount. Each tile starts on a scrambled character and
 * flips `flips` times (default 2) to its own, the upper flap falling and the lower
 * one landing, 220ms a flip, tiles 55ms apart from left to right. Seven tiles finish
 * in about 0.8s. It is held on its scrambled start while <html> has
 * `data-intro="playing"`, and with reduced motion there are no flaps: the text is
 * simply there. To replay it for new text, remount with `key={text}`.
 *
 * Changing text: pass the text the row showed before as `from`. Each tile then starts
 * on its old character instead of a scrambled one, a tile whose character is unchanged
 * does not move, and a tile that turns blank flips to blank like any other. Without
 * `from`, blank tiles never flip (on first arrival the padding just sits there).
 *
 * Text content: the characters are drawn by CSS (`content: attr(data-char)`), not as
 * text nodes, so the row's textContent holds only the visually hidden label. Crawlers
 * and copy-paste see "Feevol Into", not the tiles' scrambled letters. Each tile
 * carries its settled character in `data-char` for tests and tooling.
 *
 * No state and no effects: it renders in Server Components and adds no JavaScript.
 */

export type SplitFlapColor = "accent" | "light";
export type SplitFlapAnimate = "flip" | "none";

export interface SplitFlapProps {
  text: string;
  /** Row width in tiles. Shorter text is padded on the right with blank tiles. */
  cols?: number;
  /** Lettering: amber (`accent`, default) or near-white (`light`). */
  color?: SplitFlapColor;
  animate?: SplitFlapAnimate;
  /** How many times each tile flips before it shows its character: 1 to 3. */
  flips?: 1 | 2 | 3;
  /**
   * The text this row showed before, when it changes in place (a rotating row). Each
   * tile flips from its old character; unchanged tiles stay still; blanks flip too.
   */
  from?: string;
  /** Visually hidden text. Defaults to `text`; `null` renders none. */
  label?: string | null;
  className?: string;
}

const COLOR_CLASS: Record<SplitFlapColor, string> = {
  accent: "text-accent",
  light: "text-flap-ink",
};

/** Characters a tile may pass through on its way to its own. */
const WHEEL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

/**
 * The characters a tile shows before its own, first to last. Deterministic, so the
 * server and every build render the same thing, and never equal to the target or to
 * each other in a row.
 */
export function flapSequence(target: GlyphChar, index: number, flips: number): string[] {
  const start = (WHEEL.indexOf(target) + 1 || 1) + index * 7;
  const sequence: string[] = [];
  for (let step = 0; step < flips; step += 1) {
    let char = WHEEL[(start + step * 11 + 5) % WHEEL.length] ?? "A";
    if (char === target || char === sequence[sequence.length - 1]) {
      char = WHEEL[(start + step * 11 + 6) % WHEEL.length] ?? "B";
    }
    sequence.push(char);
  }
  return sequence;
}

function Half({
  char,
  side,
  className = "",
  j,
}: {
  char: string;
  side: "top" | "bottom";
  className?: string;
  j?: number;
}) {
  return (
    <span
      className={`${styles.half} ${styles[side]} ${className}`}
      style={j === undefined ? undefined : ({ "--j": j } as CSSProperties)}
    >
      {/* Drawn by CSS from the attribute, so the letter is not a text node. */}
      <span className={styles.char} data-char={char} />
    </span>
  );
}

/** The characters a tile shows on its way from `previous` to `target`, both included. */
export function changeSequence(
  previous: GlyphChar,
  target: GlyphChar,
  index: number,
  flips: number,
): GlyphChar[] {
  if (previous === target) return [];
  // The old character, then (for more than one flip) scrambled ones, then the new one.
  const between = flapSequence(target, index, flips - 1).filter((char) => char !== previous);
  return [previous, ...(between as GlyphChar[]), target];
}

function Tile({
  char,
  previous,
  index,
  animate,
  flips,
}: {
  char: GlyphChar;
  /** The tile's character before a change, or undefined on first arrival. */
  previous: GlyphChar | undefined;
  index: number;
  animate: boolean;
  flips: number;
}) {
  const blank = char === " ";
  // Scrambled characters (or the old one) first, the tile's own character last.
  let sequence: string[] = [];
  if (animate && previous !== undefined) sequence = changeSequence(previous, char, index, flips);
  else if (animate && !blank) sequence = [...flapSequence(char, index, flips), char];
  // A blank shows as an empty half.
  sequence = sequence.map((c) => (c === " " ? "" : c));
  const flip = `${styles.flip}`;

  return (
    <span
      className={styles.tile}
      style={{ "--i": index } as CSSProperties}
      data-flap={blank ? "blank" : "char"}
      data-char={blank ? "" : char}
    >
      <Half char={blank ? "" : char} side="top" />
      <Half char={blank ? "" : char} side="bottom" />
      {sequence.length > 0 ? (
        <>
          {/* The start: the first scrambled character's lower half, under every landing flap. */}
          <Half char={sequence[0] ?? ""} side="bottom" className={flip} />
          {sequence.slice(0, -1).map((from, j) => (
            <Half
              key={`fall-${j}`}
              char={from}
              side="top"
              className={`${flip} ${styles.fall}`}
              j={j}
            />
          ))}
          {sequence.slice(1).map((to, j) => (
            <Half
              key={`land-${j}`}
              char={to}
              side="bottom"
              className={`${flip} ${styles.land}`}
              j={j}
            />
          ))}
        </>
      ) : null}
    </span>
  );
}

export function SplitFlap({
  text,
  cols,
  color = "accent",
  animate = "flip",
  flips = 2,
  label,
  from,
  className,
}: SplitFlapProps) {
  const chars = toGlyphText(text);
  const before = from === undefined ? undefined : toGlyphText(from);
  const columns = Math.max(chars.length, before?.length ?? 0, cols ?? 0, 1);
  const tiles: GlyphChar[] = [...chars, ...Array<GlyphChar>(columns - chars.length).fill(" ")];
  const hiddenText = label === undefined ? text : label;

  return (
    <span
      className={[styles.root, className].filter(Boolean).join(" ")}
      style={{ "--cols": columns } as CSSProperties}
      data-split-flap=""
    >
      <span className={`${styles.row} ${COLOR_CLASS[color]}`} aria-hidden="true">
        {tiles.map((char, index) => (
          <Tile
            key={index}
            char={char}
            previous={before === undefined ? undefined : (before[index] ?? " ")}
            index={index}
            animate={animate === "flip"}
            flips={flips}
          />
        ))}
      </span>
      {hiddenText === null ? null : <span className="visually-hidden">{hiddenText}</span>}
    </span>
  );
}
