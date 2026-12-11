import { a11yProps, cx, type IllustrationProps } from "./shared";

/**
 * RunwayPlane (FI-015): the small flat white plane seen from above, for the scroll
 * runway and the mobile progress bar. Six shapes, so it stays crisp at 16px.
 * See illustrations/README.md.
 */

export const RUNWAY_PLANE_VIEWBOX = { width: 64, height: 64 } as const;

export type RunwayPlaneHeading = "up" | "right" | "down" | "left";

export interface RunwayPlaneProps extends IllustrationProps {
  /** Which way the nose points. Set here, so CSS transforms stay free for motion. */
  heading?: RunwayPlaneHeading;
  /** Draw the hard shadow under the plane. Turn it off below about 24px. */
  shadow?: boolean;
  /**
   * `light` (default) is the white plane, for the runway surface and other dark or
   * mid-tone grounds. `brand` is the same plane in brand blue, for `--surface` and
   * `--surface-muted`, where a white plane does not show (the mobile progress bar).
   */
  tone?: "light" | "brand";
}

const TURN: Record<RunwayPlaneHeading, number> = { up: 0, right: 90, down: 180, left: 270 };

/** Fuselage, wings, tailplane and two engines, nose up, as one path. */
const PLANE =
  "M32 3C35 3 37 9 37 16V25L61 39V45L37 40V51L45 57V61L32 58L19 61V57L27 51V40L3 45V39L27 25V16C27 9 29 3 32 3Z" +
  "M17 27h5v8h-5zM42 27h5v8h-5z";

export function RunwayPlane({
  title,
  className,
  heading = "up",
  shadow = true,
  tone = "light",
}: RunwayPlaneProps) {
  return (
    <svg
      className={cx("block overflow-visible", className)}
      viewBox={`0 0 ${RUNWAY_PLANE_VIEWBOX.width} ${RUNWAY_PLANE_VIEWBOX.height}`}
      data-illustration="runway-plane"
      {...a11yProps(title)}
    >
      {/* The shadow falls at 135 degrees on screen whichever way the nose points. */}
      {shadow ? (
        <g transform="translate(4 4)" data-part="shadow">
          <path
            d={PLANE}
            transform={`rotate(${TURN[heading]} 32 32)`}
            fill="var(--shadow)"
            fillOpacity="0.45"
          />
        </g>
      ) : null}
      <path
        d={PLANE}
        transform={`rotate(${TURN[heading]} 32 32)`}
        fill={tone === "brand" ? "var(--brand)" : "var(--illo-plane)"}
        data-part="plane"
      />
    </svg>
  );
}
