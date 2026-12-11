"use client";

import { otherTheme } from "@/lib/theme";

import styles from "./ThemeToggle.module.css";
import { useTheme } from "./useTheme";

/**
 * ThemeToggle (FI-011): the header button that switches between dawn and night
 * and stores the choice in localStorage["fi:theme"].
 *
 *   <ThemeToggle switchToNightLabel={…} switchToDawnLabel={…} />
 *
 * Both labels come from `content/` through props. The one for the theme the
 * button switches to is its accessible name and tooltip.
 */

export interface ThemeToggleProps {
  /** Accessible name while the theme is dawn, e.g. site.theme.switchToNight. */
  switchToNightLabel: string;
  /** Accessible name while the theme is night, e.g. site.theme.switchToDawn. */
  switchToDawnLabel: string;
  className?: string;
}

export function ThemeToggle({
  switchToNightLabel,
  switchToDawnLabel,
  className,
}: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();
  const label = theme === "dawn" ? switchToNightLabel : switchToDawnLabel;

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => setTheme(otherTheme(theme))}
      className={[
        "inline-flex size-11 items-center justify-center rounded-control text-ink hover:bg-surface-muted",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <svg
        className={`${styles.moon} size-5`}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a.75.75 0 0 0-.98-.9A9.75 9.75 0 1 0 21.4 15.18a.75.75 0 0 0-.9-.98Z" />
      </svg>
      <svg
        className={`${styles.sun} size-6`}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
        focusable="false"
      >
        <circle cx="12" cy="12" r="4.25" fill="currentColor" stroke="none" />
        <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.28 5.28l1.42 1.42M17.3 17.3l1.42 1.42M5.28 18.72l1.42-1.42M17.3 6.7l1.42-1.42" />
      </svg>
    </button>
  );
}
