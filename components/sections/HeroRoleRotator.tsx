"use client";

import { type PointerEvent, useEffect, useState, useSyncExternalStore } from "react";

import { INTRO_ATTRIBUTE, INTRO_PLAYING } from "@/components/intro/intro-state";
import { SplitFlap } from "@/components/ui/SplitFlap";

/**
 * RoleRotator (FI-021, FI-027): a split-flap row (or `rows` stacked rows, D-057) that
 * shows one role at a time and flips to the next every 3 seconds, in order, looping.
 * One of the spec's five client islands.
 *
 * - Pauses while the pointer is over it, while it has keyboard focus, while the tab
 *   is hidden, and while the intro overlay is playing in front of it. It is a labelled group and a tab stop for that reason: focus is
 *   the keyboard's way to hold the row still.
 * - Reduced motion: shows `reducedMotionRole` and never changes (D-012). CSS picks
 *   that row before JavaScript runs, so there is no swap after hydration.
 * - Long roles: a role wraps at word breaks over the `rows` rows of `cols` characters.
 *   One that still does not fit is replaced by its entry in `shortForms`, wrapped the
 *   same way. Every row is always drawn, lit or not, `cols` characters wide, so the
 *   block never changes size. All rows flip together.
 * - Screen readers: the tiles are hidden from them. They get every role once, in
 *   full, as a visually hidden list, and no live region.
 *
 * Copy comes in as props (the server-rendered Hero passes it from `content/site.ts`),
 * so the island does not pull the whole content file into the client bundle. Like
 * every SplitFlap, it draws tiles only: the parent supplies the dark board.
 */

export const ROLE_INTERVAL_MS = 3000;

type ShortForms = Readonly<Record<string, string>>;

/** Greedy word wrap: as many whole words per line as fit in `cols` characters. */
export function wrapWords(text: string, cols: number): string[] {
  const lines: string[] = [];
  for (const word of text.split(" ").filter(Boolean)) {
    const last = lines.at(-1);
    if (last !== undefined && last.length + 1 + word.length <= cols) {
      lines[lines.length - 1] = `${last} ${word}`;
    } else {
      lines.push(word);
    }
  }
  return lines;
}

/**
 * What each of the `rows` rows shows for `role`. The role wraps at word breaks; if it
 * does not fit `rows` rows of `cols` characters, its short form is used instead.
 * Always returns exactly `rows` strings, the unused ones empty. Text with no way to
 * fit (no short form) is kept whole on the last row instead of being cut.
 */
export function roleLines(role: string, shortForms: ShortForms, cols: number, rows = 1): string[] {
  const fits = (lines: string[]) =>
    lines.length <= rows && lines.every((line) => line.length <= cols);
  let lines = wrapWords(role, cols);
  const short = shortForms[role];
  if (!fits(lines) && short !== undefined) lines = wrapWords(short, cols);
  if (lines.length > rows) {
    lines = [...lines.slice(0, rows - 1), lines.slice(rows - 1).join(" ")];
  }
  return Array.from({ length: rows }, (_, row) => lines[row] ?? "");
}

/** The text a single row shows for `role`: the role, or its short form when it is too long. */
export function roleForRow(role: string, shortForms: ShortForms, cols: number): string {
  return roleLines(role, shortForms, cols, 1)[0] ?? "";
}

/**
 * The narrowest row, in characters, that fits every text in `texts` once each has
 * been replaced by its short form where one exists. A narrower row means bigger tiles.
 */
export function rowColumns(texts: readonly string[], shortForms: ShortForms): number {
  return Math.max(
    1,
    ...texts.map((text) => Math.min(text.length, shortForms[text]?.length ?? Infinity)),
  );
}

/** The reduced-motion media query, or null where `matchMedia` does not exist (jsdom). */
function reducedMotionQuery(): MediaQueryList | null {
  return typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;
}

function subscribeReducedMotion(onChange: () => void): () => void {
  const query = reducedMotionQuery();
  query?.addEventListener("change", onChange);
  return () => query?.removeEventListener("change", onChange);
}

const prefersReducedMotion = () => reducedMotionQuery()?.matches ?? false;

function subscribeVisibility(onChange: () => void): () => void {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}

/** Follows `data-intro` on <html>: the intro sets it while it plays and removes it at the end. */
function subscribeIntro(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: [INTRO_ATTRIBUTE],
  });
  return () => observer.disconnect();
}

const introPlaying = () => document.documentElement.getAttribute(INTRO_ATTRIBUTE) === INTRO_PLAYING;

const never = () => false;

/** Rows stacked `--flap-row-gap` apart (the parent sets it to suit its tile size). */
const ROWS_LAYOUT = "flex-col gap-[var(--flap-row-gap,0.25rem)]";
const ROWS = `flex ${ROWS_LAYOUT}`;

export interface HeroRoleRotatorProps {
  /** Every role, in the order they are shown. */
  roles: readonly string[];
  /** Short forms by full role, used when the full role does not fit the row. */
  shortForms?: ShortForms;
  /** The one text shown, still, with reduced motion. */
  reducedMotionRole: string;
  /** Accessible name of the row, announced before the role list (e.g. "Roles"). */
  label: string;
  /** Row width in characters. Default: the narrowest single row that fits every role. */
  cols?: number;
  /** Number of stacked rows a role may wrap over (default 1). */
  rows?: number;
  /** Extra classes for the root, e.g. to set `--flap-size` and `--flap-row-gap`. */
  className?: string;
}

export function HeroRoleRotator({
  roles,
  shortForms = {},
  reducedMotionRole,
  label,
  cols = rowColumns([...roles, reducedMotionRole], shortForms),
  rows = 1,
  className,
}: HeroRoleRotatorProps) {
  // `flips` counts changes since mount. It keys the rows, so each change replays the
  // flip animation, and tells the first role (which flips in with the board) apart.
  const [{ index, flips }, setRow] = useState({ index: 0, flips: 0 });
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const hidden = useSyncExternalStore(subscribeVisibility, () => document.hidden, never);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, never);

  // Behind the intro overlay the row waits, so the board arrives on the first role.
  const behindIntro = useSyncExternalStore(subscribeIntro, introPlaying, never);

  const running =
    roles.length > 1 && !reducedMotion && !hovered && !focused && !hidden && !behindIntro;

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setRow((row) => ({ index: (row.index + 1) % roles.length, flips: row.flips + 1 }));
    }, ROLE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [running, roles.length]);

  // A touch has no "leave", so only a mouse or pen hover holds the row.
  const onPointer = (over: boolean) => (event: PointerEvent) => {
    if (event.pointerType !== "touch") setHovered(over);
  };

  const role = roles[index] ?? "";
  // What the rows showed before this role: each tile flips from its old letter.
  const previousLines = roleLines(
    roles[(index - 1 + roles.length) % roles.length] ?? "",
    shortForms,
    cols,
    rows,
  );

  return (
    <div
      className={["max-w-full", className].filter(Boolean).join(" ")}
      role="group"
      aria-label={label}
      tabIndex={0}
      onPointerEnter={onPointer(true)}
      onPointerLeave={onPointer(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      data-role-rotator={running ? "running" : "paused"}
    >
      <ul className="visually-hidden">
        {roles.map((fullRole) => (
          <li key={fullRole}>{fullRole}</li>
        ))}
      </ul>
      {reducedMotion ? null : (
        <span className={`${ROWS} motion-reduce:hidden`} data-role-row="rotating">
          {roleLines(role, shortForms, cols, rows).map((line, row) => (
            <SplitFlap
              // `flips` in the key remounts every row on each change, which replays the flip.
              key={`${flips}-${row}`}
              text={line}
              cols={cols}
              color="light"
              // The first role arrives with the board; later changes flip once a tile.
              flips={flips === 0 ? 2 : 1}
              // A later role flips each tile from the letter the last role left there.
              from={flips === 0 ? undefined : (previousLines[row] ?? "")}
              label={null}
            />
          ))}
        </span>
      )}
      <span
        className={reducedMotion ? ROWS : `hidden motion-reduce:flex ${ROWS_LAYOUT}`}
        data-role-row="still"
      >
        {roleLines(reducedMotionRole, shortForms, cols, rows).map((line, row) => (
          <SplitFlap key={row} text={line} cols={cols} color="light" animate="none" label={null} />
        ))}
      </span>
    </div>
  );
}
