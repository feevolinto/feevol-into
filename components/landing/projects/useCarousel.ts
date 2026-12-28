import { useEffect, useRef, useState } from "react";

import { useReducedMotion } from "@/lib/media";

/**
 * The list is laid out three times and the visitor stays in the middle copy, so there is always a
 * neighbour on both sides and the carousel has no end.
 */
export const COPIES = 3;

/** Slides sit one step apart, and the first is centred at a scroll position of 0. */
function stepOf(track: HTMLElement): number {
  const [first, second] = track.children as unknown as HTMLElement[];
  return first && second ? second.offsetLeft - first.offsetLeft : 0;
}

/** The same slide in the middle copy, for a position in any copy. */
export function toMiddle(position: number, count: number): number {
  return count + (((position % count) + count) % count);
}

export function useCarousel(count: number) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const reducedMotion = useReducedMotion();
  /** The slide shown, or the one a button is heading for. */
  const position = useRef(count);
  /** True while a button moves the track, false while the visitor does. */
  const gliding = useRef(false);

  // The first size, a rotation, and coming back from another tab all need the slide centred again.
  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      gliding.current = false;
      element.scrollLeft = position.current * stepOf(element);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  function moveTo(next: number) {
    position.current = next;
    setActive(next % count);
  }

  function go(by: number) {
    const element = track.current;
    if (!element || by === 0) return;
    const step = stepOf(element);
    const next = toMiddle(position.current + by, count);
    // Change copies first if needed, so the next slide always comes from the expected side.
    const shift = next - (position.current + by);
    if (shift !== 0) element.scrollLeft += shift * step;
    gliding.current = true;
    moveTo(next);
    element.scrollTo({ left: next * step, behavior: reducedMotion ? "instant" : "smooth" });
  }

  function onScroll() {
    const element = track.current;
    if (!element || gliding.current) return;
    const step = stepOf(element);
    if (step > 0) moveTo(Math.round(element.scrollLeft / step));
  }

  function onScrollEnd() {
    const element = track.current;
    if (!element) return;
    gliding.current = false;
    const middle = toMiddle(position.current, count);
    if (middle === position.current) return;
    element.scrollLeft += (middle - position.current) * stepOf(element);
    position.current = middle;
  }

  function release() {
    gliding.current = false;
  }

  return {
    track,
    active,
    go,
    trackProps: { onScroll, onScrollEnd, onTouchStart: release, onWheel: release },
  };
}
