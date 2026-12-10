/**
 * Theme resolver (FI-011). Owner: Design Engineer.
 *
 * Two themes, set as `data-theme` on <html>. The visitor's stored choice wins;
 * otherwise local time decides: 06:00-17:59 is dawn, everything else is night.
 * This file has no imports and touches no browser API at module level, so Server
 * and Client Components can both use it.
 */

export const THEMES = ["dawn", "night"] as const;
export type Theme = (typeof THEMES)[number];

/** Used when nothing else is known: on the server and without JavaScript. */
export const DEFAULT_THEME: Theme = "dawn";
export const THEME_ATTRIBUTE = "data-theme";
export const THEME_STORAGE_KEY = "fi:theme";

/** Dawn runs from this hour (inclusive) to NIGHT_START_HOUR (exclusive). */
export const DAWN_START_HOUR = 6;
export const NIGHT_START_HOUR = 18;

export function isTheme(value: unknown): value is Theme {
  return value === "dawn" || value === "night";
}

export function otherTheme(theme: Theme): Theme {
  return theme === "dawn" ? "night" : "dawn";
}

/** The theme for a local hour, 0-23. */
export function themeForHour(hour: number): Theme {
  return hour >= DAWN_START_HOUR && hour < NIGHT_START_HOUR ? "dawn" : "night";
}

/** The stored choice when it is valid, otherwise the theme for the hour. */
export function resolveTheme(input: { stored: unknown; hour: number }): Theme {
  return isTheme(input.stored) ? input.stored : themeForHour(input.hour);
}

type ThemeStorage = Pick<Storage, "getItem" | "setItem">;

/**
 * The stored choice, or null when there is none, it is not a theme, or storage
 * cannot be read (private mode, blocked cookies, no window).
 */
export function readStoredTheme(
  getStorage: () => ThemeStorage = () => window.localStorage,
): Theme | null {
  try {
    const value = getStorage().getItem(THEME_STORAGE_KEY);
    return isTheme(value) ? value : null;
  } catch {
    return null;
  }
}

/** Saves the choice. Returns false, without throwing, when storage is unavailable. */
export function storeTheme(
  theme: Theme,
  getStorage: () => ThemeStorage = () => window.localStorage,
): boolean {
  try {
    getStorage().setItem(THEME_STORAGE_KEY, theme);
    return true;
  } catch {
    return false;
  }
}
