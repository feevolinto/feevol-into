import type { SVGProps } from "react";

/**
 * Shared bits for the illustrations (FI-015, FI-016). Owner: Design Engineer.
 *
 * Every illustration is decorative by default (`aria-hidden`). Pass `title` to the
 * few that carry meaning and it becomes an image with that accessible name.
 */

export interface IllustrationProps {
  /** Accessible name. Omit for decoration: the SVG is then hidden from assistive tech. */
  title?: string;
  className?: string;
}

export function a11yProps(title: string | undefined): SVGProps<SVGSVGElement> {
  return title
    ? { role: "img", "aria-label": title, focusable: "false" }
    : { "aria-hidden": "true", focusable: "false" };
}

/** Hard shadow fill: the theme's shadow colour at the theme's shadow strength. No blur, ever. */
export const HARD_SHADOW = {
  fill: "var(--shadow)",
  fillOpacity: "var(--illo-shadow-opacity)",
} as const;

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}
