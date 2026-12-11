import { useId } from "react";

import { a11yProps, cx, HARD_SHADOW, type IllustrationProps } from "./shared";

/**
 * TerminalBackdrop (FI-016): a soft, bright departure hall for the hero. A wall of
 * tall windows onto the sky, with the window frames throwing long hard shadows
 * across the floor. Low contrast on purpose: the black board and the portrait sit
 * on top of it. See illustrations/README.md.
 */

export const TERMINAL_VIEWBOX = { width: 1440, height: 810 } as const;

const W = TERMINAL_VIEWBOX.width;
const H = TERMINAL_VIEWBOX.height;
const BLEED = 200;
const GLASS_TOP = 96;
const FLOOR = 560;
const MULLION = { width: 14, pitch: 240, first: -120 } as const;

const mullions = Array.from(
  { length: Math.ceil((W + BLEED * 2) / MULLION.pitch) + 1 },
  (_, index) => MULLION.first - BLEED + (BLEED % MULLION.pitch) + index * MULLION.pitch,
);

const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}z`;

const FRAMES =
  mullions.map((x) => rect(x, GLASS_TOP, MULLION.width, FLOOR - GLASS_TOP)).join("") +
  rect(-BLEED, 296, W + BLEED * 2, 8) +
  rect(-BLEED, GLASS_TOP - 30, W + BLEED * 2, 30);

/** Each frame's shadow runs from its foot down and to the right, at 45 degrees, off the bottom edge. */
const FLOOR_SHADOWS = mullions
  .map((x) => `M${x} ${FLOOR}h${MULLION.width}l${H - FLOOR} ${H - FLOOR}h${-MULLION.width}z`)
  .join("");

/** Far side of the apron: a low pier, a control tower and a hangar, as one quiet silhouette. */
const OUTSIDE =
  "M-200 560V512H250L330 488H610V560Z" +
  "M742 560V410H734V380H786V410H778V560Z" +
  "M930 560V500Q1040 452 1150 500V560Z" +
  "M1260 560V520H1640V560Z";

export function TerminalBackdrop({
  title,
  className,
  preserveAspectRatio = "xMidYMid slice",
}: IllustrationProps & { preserveAspectRatio?: string }) {
  const skyId = useId();
  return (
    <svg
      className={cx("block", className)}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio={preserveAspectRatio}
      data-illustration="terminal-backdrop"
      {...a11yProps(title)}
    >
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--sky-top)" }} />
          <stop offset="1" style={{ stopColor: "var(--sky-bottom)" }} />
        </linearGradient>
      </defs>
      <rect
        x={-BLEED}
        y={-BLEED}
        width={W + BLEED * 2}
        height={H + BLEED * 2}
        fill="var(--illo-terminal-wall)"
      />
      <g data-layer="outside">
        <rect
          x={-BLEED}
          y={GLASS_TOP}
          width={W + BLEED * 2}
          height={FLOOR - GLASS_TOP}
          fill={`url(#${skyId})`}
          opacity="0.7"
        />
        <path d={OUTSIDE} fill="var(--illo-building-far)" opacity="0.55" />
      </g>
      <g data-layer="floor">
        <rect
          x={-BLEED}
          y={FLOOR}
          width={W + BLEED * 2}
          height={H - FLOOR + BLEED}
          fill="var(--illo-terminal-floor)"
        />
        <path d={FLOOR_SHADOWS} {...HARD_SHADOW} opacity="0.8" />
      </g>
      <g data-layer="frames">
        <path d={FRAMES} fill="var(--illo-terminal-frame)" />
      </g>
    </svg>
  );
}
