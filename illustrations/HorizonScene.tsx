import { useId } from "react";

import { a11yProps, cx, HARD_SHADOW, type IllustrationProps } from "./shared";

/**
 * HorizonScene (FI-016): the end of the page. A runway running to the horizon
 * under a wide, calm sky, with the sun (dawn) or moon (night) low over distant
 * hills. The upper two thirds is sky only, for the motto. See
 * illustrations/README.md.
 */

export const HORIZON_VIEWBOX = { width: 1440, height: 810 } as const;
/** y of the horizon line, in viewBox units. Everything above it is sky, orb and hills. */
export const HORIZON_LINE = 600;
/** Where the runway meets the horizon: the point the plane flies towards. */
export const HORIZON_VANISHING_POINT = { x: 720, y: HORIZON_LINE } as const;

export const HORIZON_LAYERS = ["sky", "orb", "hills", "ground", "runway", "tower"] as const;
export type HorizonLayer = (typeof HORIZON_LAYERS)[number];

const W = HORIZON_VIEWBOX.width;
const H = HORIZON_VIEWBOX.height;
const BLEED = 200;
const VP = HORIZON_VANISHING_POINT;

/** A centre-line dash in perspective: a slice of the thin wedge that runs to the vanishing point. */
function dash(from: number, to: number): string {
  const half = (y: number) => ((y - VP.y) / (H - VP.y)) * 9;
  return `M${VP.x - half(from)} ${from}H${VP.x + half(from)}L${VP.x + half(to)} ${to}H${VP.x - half(to)}Z`;
}

const DASHES = [
  [614, 622],
  [632, 646],
  [662, 686],
  [712, 752],
  [790, 860],
]
  .map(([from, to]) => dash(from ?? 0, to ?? 0))
  .join("");

export interface HorizonSceneProps extends IllustrationProps {
  preserveAspectRatio?: string;
  /** Extra class names per layer group, for animation hooks. */
  layerClassName?: Partial<Record<HorizonLayer, string>>;
}

export function HorizonScene({
  title,
  className,
  preserveAspectRatio = "xMidYMax slice",
  layerClassName = {},
}: HorizonSceneProps) {
  const skyId = useId();
  const layer = (name: HorizonLayer) => ({ "data-layer": name, className: layerClassName[name] });

  return (
    <svg
      className={cx("block", className)}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio={preserveAspectRatio}
      data-illustration="horizon-scene"
      {...a11yProps(title)}
    >
      <defs>
        <linearGradient
          id={skyId}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="0"
          y2={HORIZON_LINE}
        >
          <stop offset="0" style={{ stopColor: "var(--sky-top)" }} />
          <stop offset="1" style={{ stopColor: "var(--sky-bottom)" }} />
        </linearGradient>
      </defs>
      <g {...layer("sky")}>
        <rect
          x={-BLEED}
          y={-BLEED * 4}
          width={W + BLEED * 2}
          height={HORIZON_LINE + BLEED * 4}
          fill={`url(#${skyId})`}
        />
      </g>
      <g {...layer("orb")}>
        <circle cx="800" cy="566" r="58" fill="var(--illo-orb)" />
      </g>
      <g {...layer("hills")}>
        <path
          d="M-200 600V560L40 520L210 556L420 478L560 548L700 570L860 540L1090 572L1260 506L1420 560L1640 530V600Z"
          fill="var(--illo-building-far)"
        />
        <path
          d="M-200 600V582L160 560L380 584L640 572L900 590L1180 566L1640 588V600Z"
          fill="var(--illo-building-mid)"
        />
      </g>
      <g {...layer("ground")}>
        <rect
          x={-BLEED}
          y={HORIZON_LINE}
          width={W + BLEED * 2}
          height={H - HORIZON_LINE + BLEED}
          fill="var(--illo-ground)"
        />
      </g>
      <g {...layer("runway")}>
        <path
          d={`M${VP.x - 10} ${VP.y}H${VP.x + 10}L${VP.x + 330} ${H + BLEED}H${VP.x - 330}Z`}
          fill="var(--illo-runway)"
        />
        <path d={DASHES} fill="var(--illo-runway-mark)" />
      </g>
      <g {...layer("tower")}>
        {/* The tower's long hard shadow, down and to the right across the ground. */}
        <path
          d={`M600 648H618L${618 + H - 648 + BLEED} ${H + BLEED}H${600 + H - 648 + BLEED}Z`}
          {...HARD_SHADOW}
        />
        <path d="M600 648V560H590V532H628V560H618V648Z" fill="var(--illo-plane)" />
        <path d="M590 540H628V552H590Z" fill="var(--illo-glass)" />
        <path d="M607 532V508H611V532Z" fill="var(--illo-plane)" />
      </g>
    </svg>
  );
}
