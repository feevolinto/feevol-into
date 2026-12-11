import { useId } from "react";

import { a11yProps, cx, type IllustrationProps } from "./shared";

/**
 * PlaneExterior (FI-015): a flat airliner seen from the side, nose to the right,
 * with its row of cabin windows. No livery: a white body, a brand-blue fin and
 * one amber window, the one the intro pulls back from. See illustrations/README.md.
 */

export const PLANE_EXTERIOR_VIEWBOX = { width: 1200, height: 360 } as const;

/** Cabin windows: a row of pills along the fuselage. */
const WINDOW = { first: 318, y: 168, width: 14, height: 22, pitch: 34, count: 19 } as const;
/** Index of the amber window, counted from the tail. */
export const PLANE_HERO_WINDOW_INDEX = 11;
/** Centre of the amber window in viewBox units: the point the intro zooms out from. */
export const PLANE_HERO_WINDOW = {
  x: WINDOW.first + PLANE_HERO_WINDOW_INDEX * WINDOW.pitch + WINDOW.width / 2,
  y: WINDOW.y + WINDOW.height / 2,
} as const;

const FUSELAGE =
  "M168 146H1004C1086 146 1146 168 1156 196C1146 222 1076 234 1004 234H336C226 234 122 202 46 170V160C92 150 128 146 168 146Z";

export interface PlaneExteriorProps extends IllustrationProps {
  /** Class for the group that holds the whole aircraft (the part that moves). */
  planeClassName?: string;
}

export function PlaneExterior({ title, className, planeClassName }: PlaneExteriorProps) {
  const bodyClip = useId();
  const windows = Array.from({ length: WINDOW.count }, (_, index) => index);

  return (
    <svg
      className={cx("block overflow-visible", className)}
      viewBox={`0 0 ${PLANE_EXTERIOR_VIEWBOX.width} ${PLANE_EXTERIOR_VIEWBOX.height}`}
      data-illustration="plane-exterior"
      {...a11yProps(title)}
    >
      <defs>
        <clipPath id={bodyClip}>
          <path d={FUSELAGE} />
        </clipPath>
      </defs>
      <g
        data-part="plane"
        className={planeClassName}
        // Rotation for take-off pivots about the main gear, under the wing root.
        style={{ transformBox: "view-box", transformOrigin: "560px 250px" }}
      >
        {/* Fin */}
        <path d="M252 147L158 34Q154 28 146 28H92L122 147Z" fill="var(--brand)" />
        <path d={FUSELAGE} fill="var(--illo-plane)" />
        {/* Belly in shade. */}
        <rect
          x="0"
          y="208"
          width="1200"
          height="40"
          fill="var(--illo-plane-shade)"
          clipPath={`url(#${bodyClip})`}
        />
        {/* Cockpit glass */}
        <path d="M1046 160C1076 163 1100 171 1114 182H1046Z" fill="var(--illo-glass)" />
        <g data-part="windows" fill="var(--illo-glass)">
          {windows.map((index) =>
            index === PLANE_HERO_WINDOW_INDEX ? null : (
              <rect
                key={index}
                x={WINDOW.first + index * WINDOW.pitch}
                y={WINDOW.y}
                width={WINDOW.width}
                height={WINDOW.height}
                rx={WINDOW.width / 2}
              />
            ),
          )}
        </g>
        <rect
          data-part="hero-window"
          x={WINDOW.first + PLANE_HERO_WINDOW_INDEX * WINDOW.pitch}
          y={WINDOW.y}
          width={WINDOW.width}
          height={WINDOW.height}
          rx={WINDOW.width / 2}
          fill="var(--accent)"
        />
        {/* Engine, then the near wing over it, then the winglet. */}
        <g data-part="engine">
          <rect x="548" y="244" width="128" height="48" rx="24" fill="var(--illo-plane)" />
          <path
            d="M548 268h128a24 24 0 0 1-24 24h-80a24 24 0 0 1-24-24Z"
            fill="var(--illo-plane-shade)"
          />
          <path d="M652 244a24 24 0 0 1 0 48Z" fill="var(--brand)" />
        </g>
        <path d="M724 214L500 224L250 300Q240 305 252 307L322 308Z" fill="var(--illo-plane)" />
        <path d="M322 308L252 307L226 268Q224 262 232 263L252 266Z" fill="var(--brand)" />
        {/* Near tailplane */}
        <path d="M256 170L150 174L100 200Q94 204 104 205L146 206Z" fill="var(--illo-plane-shade)" />
      </g>
    </svg>
  );
}
