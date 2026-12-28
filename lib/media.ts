import { useCallback, useSyncExternalStore } from "react";

/** When /about is a canvas. Anything smaller stacks the chapters. */
export const CANVAS_QUERY = "(min-width: 1024px) and (min-height: 640px)";

/** False on the server and during hydration, then live. */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export function useReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}
