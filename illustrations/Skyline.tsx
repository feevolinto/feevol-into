import { useId } from "react";

import { a11yProps, cx, HARD_SHADOW, type IllustrationProps } from "./shared";

/**
 * Skyline (FI-015): a flat city under the theme's sky. One file serves dawn and
 * night: every colour is a token, and the night theme turns the windows amber and
 * the stars on. See illustrations/README.md for layers and sizes.
 */

export const SKYLINE_VIEWBOX = { width: 1440, height: 810 } as const;
export const SKYLINE_LAYERS = ["sky", "stars", "orb", "clouds", "far", "mid", "near"] as const;
export type SkylineLayer = (typeof SKYLINE_LAYERS)[number];

export interface SkylineProps extends IllustrationProps {
  /** How the 16:9 scene fits its box. Default covers the box, anchored to the bottom. */
  preserveAspectRatio?: string;
  /** Extra class names per layer group, for animation hooks. */
  layerClassName?: Partial<Record<SkylineLayer, string>>;
}

const GROUND = SKYLINE_VIEWBOX.height;
/** Layers run this far past both edges so a parallax shift never shows a gap. */
const BLEED = 200;

type Roof = "flat" | "step" | "slant" | "mast";
type Building = readonly [x: number, width: number, height: number, roof?: Roof];

const FAR: Building[] = [
  [-150, 120, 230],
  [-20, 100, 210],
  [100, 70, 262],
  [180, 110, 190],
  [300, 60, 300],
  [370, 100, 232],
  [480, 80, 270],
  [570, 120, 204],
  [700, 70, 318],
  [780, 100, 240],
  [890, 90, 282],
  [990, 110, 212],
  [1110, 70, 308],
  [1190, 100, 232],
  [1300, 80, 270],
  [1385, 90, 204],
  [1490, 110, 250],
];

const MID: Building[] = [
  [-130, 140, 250, "flat"],
  [40, 120, 300, "step"],
  [190, 90, 380, "mast"],
  [310, 140, 240, "flat"],
  [500, 100, 420, "step"],
  [640, 150, 280, "slant"],
  [830, 90, 360, "mast"],
  [950, 130, 250, "flat"],
  [1120, 110, 400, "step"],
  [1260, 140, 290, "slant"],
  [1430, 150, 240, "flat"],
];

const NEAR: Building[] = [
  [-170, 140, 150],
  [-20, 180, 190],
  [185, 120, 140],
  [330, 170, 250, "step"],
  [540, 160, 160],
  [730, 190, 210],
  [950, 140, 130],
  [1110, 200, 240, "step"],
  [1330, 130, 170],
  [1480, 160, 140],
];

const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}z`;

/** All the blocks of one layer as a single path, with a base slab under them. */
function layerPath(buildings: Building[], slab: number): string {
  const parts = [rect(-BLEED, GROUND - slab, SKYLINE_VIEWBOX.width + BLEED * 2, slab)];
  for (const [x, w, h, roof = "flat"] of buildings) {
    const top = GROUND - h;
    parts.push(rect(x, top, w, h));
    if (roof === "step") parts.push(rect(x + w * 0.2, top - 30, w * 0.6, 30));
    if (roof === "mast")
      parts.push(rect(x + w / 2 - 14, top - 18, 28, 18), rect(x + w / 2 - 2, top - 78, 4, 60));
    if (roof === "slant") parts.push(`M${x} ${top}h${w}v-38z`);
  }
  return parts.join("");
}

/**
 * Hard shadows at 135 degrees: each building taller than its right-hand neighbour
 * casts a 45-degree edge down across that neighbour's face.
 */
function shadowPath(buildings: Building[]): string {
  const parts: string[] = [];
  buildings.forEach(([ax, aw, ah], index) => {
    const next = buildings[index + 1];
    if (!next) return;
    const [bx, bw, bh] = next;
    const edge = ax + aw;
    const casterTop = GROUND - ah;
    const top = GROUND - bh;
    const left = Math.max(bx, edge);
    const right = bx + bw;
    if (ah <= bh || left >= right) return;
    const lineAt = (x: number) => casterTop + (x - edge);
    const yLeft = Math.max(top, lineAt(left));
    if (yLeft >= GROUND) return;
    const points: [number, number][] = [[left, yLeft]];
    const kink = edge + (top - casterTop);
    if (kink > left && kink < right) points.push([kink, top]);
    const yRight = Math.max(top, lineAt(right));
    if (yRight >= GROUND) {
      points.push([edge + (GROUND - casterTop), GROUND]);
    } else {
      points.push([right, yRight], [right, GROUND]);
    }
    points.push([left, GROUND]);
    parts.push(`M${points.map(([x, y]) => `${Math.round(x)} ${Math.round(y)}`).join("L")}z`);
  });
  return parts.join("");
}

/** Deterministic scatter, so the server and every build draw the same windows. */
function pick(seed: number): number {
  const value = Math.sin(seed * 127.1) * 43758.5453;
  return value - Math.floor(value);
}

function windowPaths(
  buildings: Building[],
  seed: number,
  size: readonly [number, number],
  gap: readonly [number, number],
) {
  const [w, h] = size;
  const [gx, gy] = gap;
  let dim = "";
  let lit = "";
  buildings.forEach(([x, width, height], b) => {
    const cols = Math.floor((width - 20) / gx);
    const rows = Math.floor((height - 34) / gy);
    const startX = x + (width - (cols - 1) * gx - w) / 2;
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const roll = pick(seed + b * 31 + row * 7 + col * 13);
        if (roll < 0.5) continue;
        const d = `M${Math.round(startX + col * gx)} ${GROUND - height + 18 + row * gy}h${w}v${h}h${-w}z`;
        if (roll < 0.72) dim += d;
        else lit += d;
      }
    }
  });
  return { dim, lit };
}

const FAR_PATH = layerPath(FAR, 150);
const MID_PATH = layerPath(MID, 110);
const NEAR_PATH = layerPath(NEAR, 70);
const MID_SHADOWS = shadowPath(MID);
const NEAR_SHADOWS = shadowPath(NEAR);
const MID_WINDOWS = windowPaths(MID, 3, [9, 12], [26, 32]);
const NEAR_WINDOWS = windowPaths(NEAR, 11, [10, 14], [28, 34]);

const STARS =
  "M96 84h0M232 168h0M318 58h0M452 132h0M560 44h0M664 196h0M742 92h0M858 150h0M930 38h0M1124 74h0M1218 176h0M1302 110h0M1388 52h0M178 262h0M1352 248h0";

const CLOUDS = [
  // x, y, width of the long bar; a shorter bar rides on top of it.
  [210, 250, 250],
  [640, 150, 190],
  [1150, 215, 220],
] as const;

export function Skyline({
  title,
  className,
  preserveAspectRatio = "xMidYMax slice",
  layerClassName = {},
}: SkylineProps) {
  const skyId = useId();
  const layer = (name: SkylineLayer) => ({ "data-layer": name, className: layerClassName[name] });

  return (
    <svg
      className={cx("block", className)}
      viewBox={`0 0 ${SKYLINE_VIEWBOX.width} ${SKYLINE_VIEWBOX.height}`}
      preserveAspectRatio={preserveAspectRatio}
      data-illustration="skyline"
      {...a11yProps(title)}
    >
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--sky-top)" }} />
          <stop offset="1" style={{ stopColor: "var(--sky-bottom)" }} />
        </linearGradient>
      </defs>
      <g {...layer("sky")}>
        <rect
          x={-BLEED}
          y={-BLEED}
          width={SKYLINE_VIEWBOX.width + BLEED * 2}
          height={GROUND + BLEED * 2}
          fill={`url(#${skyId})`}
        />
      </g>
      <g {...layer("stars")}>
        <path d={STARS} stroke="var(--illo-star)" strokeWidth="5" strokeLinecap="round" />
      </g>
      <g {...layer("orb")}>
        <circle cx="1010" cy="330" r="64" fill="var(--illo-orb)" />
      </g>
      <g {...layer("clouds")} fill="var(--illo-cloud)">
        {CLOUDS.map(([x, y, w]) => (
          <g key={x}>
            <rect x={x} y={y} width={w} height="34" rx="17" />
            <rect x={x + w * 0.22} y={y - 24} width={w * 0.46} height="34" rx="17" />
          </g>
        ))}
      </g>
      <g {...layer("far")}>
        <path d={FAR_PATH} fill="var(--illo-building-far)" />
      </g>
      <g {...layer("mid")}>
        <path d={MID_PATH} fill="var(--illo-building-mid)" />
        <path d={MID_SHADOWS} {...HARD_SHADOW} />
        <path d={MID_WINDOWS.dim} fill="var(--illo-window)" />
        <path d={MID_WINDOWS.lit} fill="var(--illo-window-lit)" />
      </g>
      <g {...layer("near")}>
        <path d={NEAR_PATH} fill="var(--illo-building-near)" />
        <path d={NEAR_SHADOWS} {...HARD_SHADOW} />
        <path d={NEAR_WINDOWS.dim} fill="var(--illo-window)" />
        <path d={NEAR_WINDOWS.lit} fill="var(--illo-window-lit)" />
      </g>
    </svg>
  );
}
