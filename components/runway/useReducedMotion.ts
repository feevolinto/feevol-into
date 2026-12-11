import { useSyncExternalStore } from "react";

/** The reduced-motion media query, or null where `matchMedia` does not exist (jsdom). */
function query(): MediaQueryList | null {
  return typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;
}

function subscribe(onChange: () => void): () => void {
  const media = query();
  media?.addEventListener("change", onChange);
  return () => media?.removeEventListener("change", onChange);
}

/** The visitor's reduced-motion preference right now. For use outside React. */
export const prefersReducedMotion = () => query()?.matches ?? false;

/** The visitor's reduced-motion preference, kept up to date. False on the server. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, prefersReducedMotion, () => false);
}
