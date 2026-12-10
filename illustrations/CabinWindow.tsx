import { type ReactNode, useId } from "react";

import { cx, HARD_SHADOW } from "./shared";

/**
 * CabinWindow (FI-015): a pill-shaped aircraft window in a flat cabin wall, with
 * whatever you pass as `children` seen through the pane (the Skyline, in the
 * intro). The frame and the view are separate elements, so the view can move or
 * scale on its own. See illustrations/README.md.
 *
 * It fills its parent, which must have a size (it is a size container). The pane
 * is always at least 32% of the container in both directions, so scaling the
 * whole component 3.2x about its centre makes the view cover the container.
 */

export interface CabinWindowProps {
  /** The view through the pane. It is clipped to the pill. */
  children?: ReactNode;
  className?: string;
}

/** Pane geometry in the window's own 300 x 400 viewBox: a stadium, radius 150. */
const PANE = { width: 300, height: 400 } as const;
/** How far the frame reaches past the pane. */
const FRAME = 26;
const BEZEL = 9;

const stadium = (grow: number, dx = 0, dy = 0) => {
  const r = PANE.width / 2 + grow;
  const x = -grow + dx;
  const y = -grow + dy;
  const h = PANE.height + grow * 2;
  return `M${x} ${y + r}a${r} ${r} 0 0 1 ${r * 2} 0v${h - r * 2}a${r} ${r} 0 0 1 ${-r * 2} 0z`;
};

const VIEWBOX = `0 0 ${PANE.width} ${PANE.height}`;
const FILL = "absolute inset-0 size-full overflow-visible";

export function CabinWindow({ children, className }: CabinWindowProps) {
  const paneClip = useId();
  const frameRadius = PANE.width / 2 + FRAME;
  return (
    <div
      className={cx("relative size-full overflow-hidden", className)}
      style={{ containerType: "size", backgroundColor: "var(--illo-cabin-wall)" }}
      data-illustration="cabin-window"
      aria-hidden="true"
    >
      <div
        className="absolute inset-x-0 bottom-0 h-[18%]"
        style={{ backgroundColor: "var(--illo-cabin-wall-shade)" }}
        data-part="wall-panel"
      />
      <div
        className="absolute inset-0 m-auto"
        style={{ width: "max(32cqw, 24cqh)", aspectRatio: `${PANE.width} / ${PANE.height}` }}
        data-part="window"
      >
        <svg className={FILL} viewBox={VIEWBOX} data-part="frame" focusable="false">
          {/* The frame's long hard shadow: the frame shape swept down and to the right. */}
          <g style={{ opacity: "var(--illo-shadow-opacity)" }} data-part="frame-shadow">
            <path
              d="M150 150V250L3150 3250V3150Z"
              fill="var(--shadow)"
              stroke="var(--shadow)"
              strokeWidth={frameRadius * 2}
              strokeLinejoin="round"
            />
          </g>
          <path d={stadium(FRAME)} fill="var(--illo-cabin-frame)" />
          <path d={stadium(BEZEL)} fill="var(--illo-cabin-wall-shade)" />
        </svg>
        <div
          className="absolute inset-0 overflow-hidden rounded-pill"
          style={{ backgroundColor: "var(--sky-bottom)" }}
          data-part="view"
        >
          {children}
        </div>
        <svg
          className={cx(FILL, "pointer-events-none")}
          viewBox={VIEWBOX}
          data-part="glass"
          focusable="false"
        >
          <clipPath id={paneClip}>
            <path d={stadium(0)} />
          </clipPath>
          <g clipPath={`url(#${paneClip})`}>
            {/* The frame's own depth: a hard shadow just inside the top-left edge. */}
            <path
              d={`M-60 -60h420v520h-420z${stadium(0, 12, 12)}`}
              fillRule="evenodd"
              {...HARD_SHADOW}
            />
          </g>
        </svg>
      </div>
    </div>
  );
}
