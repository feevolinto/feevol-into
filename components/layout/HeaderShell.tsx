"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { HEADER_SCROLL_TOLERANCE, nextHeaderHidden } from "./header-scroll";

/**
 * The `<header>` element and its hide-on-scroll behaviour (FI-040). A small client
 * piece (ruling D-014); everything inside it is passed in as children.
 *
 * - Hides on scroll down and returns on scroll up. Only `translate` changes (D-035);
 *   with reduced motion the site-wide rule makes the change instant.
 * - Never hidden while keyboard focus is inside it: `:has(:focus-visible)` wins in CSS
 *   and the scroll rule skips hiding, and any focus moving in clears the hidden state.
 *   Focus left behind by a mouse click does not pin it.
 * - The header is sticky, so it keeps its place in the page flow and nothing needs a
 *   spacer under it.
 */
export function HeaderShell({ children }: { children: ReactNode }) {
  const header = useRef<HTMLElement>(null);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    lastY.current = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const previousY = lastY.current;
      // Keyboard focus inside the header pins it in view.
      const pinned = header.current?.matches(":has(:focus-visible)") ?? false;
      setHidden((current) => !pinned && nextHeaderHidden(current, previousY, y));
      if (Math.abs(y - lastY.current) > HEADER_SCROLL_TOLERANCE) lastY.current = y;
    };
    const onScroll = () => {
      if (frame === 0) frame = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header
      ref={header}
      data-hidden={hidden || undefined}
      onFocus={() => setHidden(false)}
      className="sticky top-0 z-40 border-b border-border bg-surface transition-transform duration-base ease-standard has-[:focus-visible]:translate-y-0! data-hidden:-translate-y-full"
    >
      {children}
    </header>
  );
}
