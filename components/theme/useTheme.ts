"use client";

import { useSyncExternalStore } from "react";

import { DEFAULT_THEME, isTheme, storeTheme, type Theme, THEME_ATTRIBUTE } from "@/lib/theme";

/**
 * The active theme, read from `data-theme` on <html> (FI-011).
 *
 * There is no ThemeProvider: the attribute is the single source of truth. The
 * pre-paint script writes it, CSS reads it, and this hook follows it, so any
 * number of components stay in step without a context.
 *
 * During server rendering and hydration the hook returns the default ("dawn"),
 * then the real theme straight after. Anything that must be right on the first
 * paint should be styled from the attribute in CSS, not from this value.
 */

function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: [THEME_ATTRIBUTE],
  });
  return () => observer.disconnect();
}

function getSnapshot(): Theme {
  const value = document.documentElement.getAttribute(THEME_ATTRIBUTE);
  return isTheme(value) ? value : DEFAULT_THEME;
}

function getServerSnapshot(): Theme {
  return DEFAULT_THEME;
}

/** Switches the theme now and remembers the choice (if storage allows). */
export function setTheme(theme: Theme): void {
  document.documentElement.setAttribute(THEME_ATTRIBUTE, theme);
  storeTheme(theme);
}

export function useTheme(): { theme: Theme; setTheme: (theme: Theme) => void } {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return { theme, setTheme };
}
