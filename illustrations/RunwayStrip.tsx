import { useId } from "react";

import { a11yProps, cx, type IllustrationProps } from "./shared";

/**
 * RunwayStrip (FI-015): the 56px runway the plane rolls down, as tall as its
 * parent. The centre-line dashes are one repeating unit in their own group, so
 * moving that group by one unit loops without a seam. See illustrations/README.md.
 */

export const RUNWAY_WIDTH = 56;
/** One dash plus one gap, in px. Translate the dashes group by this much to loop. */
export const RUNWAY_DASH_UNIT = 48;

export interface RunwayStripProps extends IllustrationProps {
  /** Class for the dashes group (the part that moves). */
  dashesClassName?: string;
}

export function RunwayStrip({ title, className, dashesClassName }: RunwayStripProps) {
  const dashId = useId();
  return (
    <svg
      className={cx("block h-full overflow-hidden", className)}
      width={RUNWAY_WIDTH}
      data-illustration="runway-strip"
      {...a11yProps(title)}
    >
      <defs>
        <pattern
          id={dashId}
          width={RUNWAY_WIDTH}
          height={RUNWAY_DASH_UNIT}
          patternUnits="userSpaceOnUse"
        >
          <rect
            x={RUNWAY_WIDTH / 2 - 2}
            y="12"
            width="4"
            height="24"
            fill="var(--illo-runway-mark)"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="var(--illo-runway)" data-part="surface" />
      <g data-part="edges" fill="var(--illo-runway-mark)" fillOpacity="0.5">
        <rect x="5" width="2" height="100%" />
        <rect x={RUNWAY_WIDTH - 7} width="2" height="100%" />
      </g>
      {/* Two overlapping rects cover one unit above and below the strip, so the loop never shows an end. */}
      <g data-part="dashes" className={dashesClassName} fill={`url(#${dashId})`}>
        <rect y={-RUNWAY_DASH_UNIT} width="100%" height="100%" />
        <rect y="50%" width="100%" height="100%" />
      </g>
    </svg>
  );
}
