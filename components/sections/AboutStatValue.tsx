"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The number on a community stat tile (FI-043). It counts up once, the first time the
 * tile scrolls into view. One of the small client pieces ruling D-014 allows.
 *
 * - The server renders the final value and it stays in the page until the count starts,
 *   so it is what shows without JavaScript, in print and in a full-page capture.
 * - Screen readers always get the final value; the counting text is `aria-hidden`.
 * - With `prefers-reduced-motion: reduce` nothing counts.
 * - A tile already on screen when the page loads keeps its final value: swapping it
 *   to 0 in front of the reader would be a flash, not a count.
 * - When the count ends the original string is rendered again, so the final value can
 *   never differ from `content/`.
 * - Nothing moves: the number has its own line in the tile, so a shorter number while
 *   counting changes no layout.
 */

const DURATION_MS = 900;

/** Splits "900+" into 900 and "+", "1 year" into 1 and " year". `null` when there is no leading number. */
export function parseStat(value: string): { target: number; suffix: string } | null {
  const match = /^(\d+)(.*)$/.exec(value);
  if (match?.[1] === undefined) return null;
  return { target: Number(match[1]), suffix: match[2] ?? "" };
}

/** The whole number to show at `progress` (0 to 1), easing out. Never above `target`. */
export function countAt(target: number, progress: number): number {
  const clamped = Math.min(Math.max(progress, 0), 1);
  const eased = 1 - (1 - clamped) ** 3;
  return Math.min(target, Math.round(target * eased));
}

export function AboutStatValue({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  // `null` means "show the final value as written".
  const [count, setCount] = useState<number | null>(null);
  const parsed = parseStat(value);
  const target = parsed?.target ?? 0;

  useEffect(() => {
    const element = ref.current;
    // Counting from 0 to 1 is not a count, so "1 year" stays still.
    if (element === null || target < 2) return;
    if (typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let first = true;

    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (entry === undefined) return;

      // First report: a tile already on screen at load keeps its final value.
      if (first) {
        first = false;
        if (entry.isIntersecting) observer.disconnect();
        return;
      }
      if (!entry.isIntersecting) return;

      // The count starts from zero only now, as the tile's edge enters the screen.
      observer.disconnect();
      const start = performance.now();
      setCount(0);
      const tick = (now: number) => {
        const progress = (now - start) / DURATION_MS;
        if (progress >= 1) {
          setCount(null);
          return;
        }
        setCount(countAt(target, progress));
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    observer.observe(element);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [target]);

  if (count === null || parsed === null) {
    return <span ref={ref}>{value}</span>;
  }

  return (
    <span ref={ref}>
      <span className="visually-hidden">{value}</span>
      <span aria-hidden="true">
        {count}
        {parsed.suffix}
      </span>
    </span>
  );
}
