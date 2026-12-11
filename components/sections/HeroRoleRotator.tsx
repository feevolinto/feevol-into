"use client";

import { type PointerEvent, useEffect, useState, useSyncExternalStore } from "react";

import { DotMatrix } from "@/components/ui/DotMatrix";

/**
 * RoleRotator (FI-021): one DotMatrix row that shows one role at a time and flips to
 * the next every 3 seconds, in order, looping. One of the spec's five client islands.
 *
 * - Pauses while the pointer is over it, while it has keyboard focus and while the
 *   tab is hidden. It is a labelled group and a tab stop for that reason: focus is
 *   the keyboard's way to hold the row still.
 * - Reduced motion: shows `reducedMotionRole` and never changes (D-012). CSS picks
 *   that row before JavaScript runs, so there is no swap after hydration.
 * - Long roles: a role longer than the row (`cols` characters) is replaced by its
 *   entry in `shortForms`. The row is always `cols` characters wide, so it never
 *   changes size.
 * - Screen readers: the dots are hidden from them. They get every role once, in
 *   full, as a visually hidden list, and no live region.
 *
 * Copy comes in as props (the server-rendered Hero passes it from `content/site.ts`),
 * so the island does not pull the whole content file into the client bundle. Like
 * every DotMatrix, it draws dots only: the parent supplies the dark board.
 */

export const ROLE_INTERVAL_MS = 3000;

type ShortForms = Readonly<Record<string, string>>;

/** The text the row shows for `role`: the role itself, or its short form when it is too long. */
export function roleForRow(role: string, shortForms: ShortForms, cols: number): string {
  return role.length > cols ? (shortForms[role] ?? role) : role;
}

/**
 * The narrowest row, in characters, that fits every text in `texts` once each has
 * been replaced by its short form where one exists. A narrower row means bigger dots.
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

const never = () => false;

export interface HeroRoleRotatorProps {
  /** Every role, in the order they are shown. */
  roles: readonly string[];
  /** Short forms by full role, used when the full role does not fit the row. */
  shortForms?: ShortForms;
  /** The one text shown, still, with reduced motion. */
  reducedMotionRole: string;
  /** Accessible name of the row, announced before the role list (e.g. "Roles"). */
  label: string;
  /** Row width in characters. Default: the narrowest row that fits every role. */
  cols?: number;
  /** Extra classes for the root, e.g. `[--dot-pitch:…]` to size the dots. */
  className?: string;
}

export function HeroRoleRotator({
  roles,
  shortForms = {},
  reducedMotionRole,
  label,
  cols = rowColumns([...roles, reducedMotionRole], shortForms),
  className,
}: HeroRoleRotatorProps) {
  // `flips` counts changes since mount. It keys the row, so each change replays the
  // flip animation, and tells the first role (which flickers in with the board) apart.
  const [{ index, flips }, setRow] = useState({ index: 0, flips: 0 });
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const hidden = useSyncExternalStore(subscribeVisibility, () => document.hidden, never);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, never);

  const running = roles.length > 1 && !reducedMotion && !hovered && !focused && !hidden;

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
        <span className="flex motion-reduce:hidden" data-role-row="rotating">
          <DotMatrix
            key={flips}
            text={roleForRow(role, shortForms, cols)}
            cols={cols}
            animate={flips === 0 ? "flicker" : "flip"}
            label={null}
            className="align-top"
          />
        </span>
      )}
      <span className={reducedMotion ? "flex" : "hidden motion-reduce:flex"} data-role-row="still">
        <DotMatrix text={reducedMotionRole} cols={cols} label={null} className="align-top" />
      </span>
    </div>
  );
}
