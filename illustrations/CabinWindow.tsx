import type { CSSProperties, ReactNode } from "react";

import {
  PANE_HEIGHT_CQH,
  PANE_MAX_ASPECT,
  PANE_MIN_ASPECT,
  PANE_WIDTH_CQH,
  PANE_WIDTH_CQW,
} from "./cabin-window-geometry";
import { cx } from "./shared";

/**
 * CabinWindow (FI-015): a pill-shaped aircraft window in a flat cabin wall, with
 * whatever you pass as `children` seen through the pane (the Skyline, in the
 * intro). The frame and the view are separate elements, so the view can move or
 * scale on its own. See illustrations/README.md.
 *
 * It fills its parent, which must have a size (it is a size container). It is drawn
 * with CSS shapes, not an SVG, because the pane's proportions follow the container.
 *
 * The 3.2x guarantee (D-046): scale the whole component 3.2x about its centre and
 * the view covers the container, at any aspect ratio from 1:5 to 6:1. The sizes
 * that make this true are in cabin-window-geometry.ts and are unit-tested. Nothing
 * is drawn over the view, so at 3.2x only the view is on screen.
 */

export interface CabinWindowProps {
  /** The view through the pane. It is clipped to the pill. */
  children?: ReactNode;
  className?: string;
}

const paneWidth = `max(${PANE_WIDTH_CQW}cqw, ${PANE_WIDTH_CQH}cqh)`;

const WINDOW_VARS = {
  "--pane-w": paneWidth,
  "--pane-h": `max(calc(var(--pane-w) * ${PANE_MIN_ASPECT}), min(calc(var(--pane-w) * ${PANE_MAX_ASPECT}), ${PANE_HEIGHT_CQH}cqh))`,
  /** How far the frame, and the bezel inside it, reach past the pane. */
  "--frame": "calc(var(--pane-w) * 0.1)",
  "--bezel": "calc(var(--pane-w) * 0.045)",
  /** The frame's outer width, and the length of its long shadow (longer than any container). */
  "--frame-w": "calc(var(--pane-w) + var(--frame) * 2)",
  "--reach": "300cqmax",
  width: "var(--pane-w)",
  height: "var(--pane-h)",
} as CSSProperties;

const SHADOW = "absolute bg-shadow";
const hardShadow =
  "color-mix(in srgb, var(--shadow) calc(var(--illo-shadow-opacity) * 100%), transparent)";

export function CabinWindow({ children, className }: CabinWindowProps) {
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
      <div className="absolute inset-0 m-auto" style={WINDOW_VARS} data-part="window">
        {/*
         * The frame's long hard shadow: the frame's outline swept down and to the right
         * at 135 degrees. Two long capsules from the frame's two round ends, and the
         * slanted band between them. One opacity on the group keeps the overlaps flat.
         */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{ opacity: "var(--illo-shadow-opacity)" }}
          data-part="frame-shadow"
        >
          <div
            className={`${SHADOW} rounded-pill`}
            style={{
              left: "calc(var(--frame) * -1)",
              top: "calc(var(--frame) * -1)",
              width: "var(--frame-w)",
              height: "var(--reach)",
              transformOrigin: "50% calc(var(--frame-w) / 2)",
              transform: "rotate(-45deg)",
            }}
          />
          <div
            className={`${SHADOW} rounded-pill`}
            style={{
              left: "calc(var(--frame) * -1)",
              top: "calc(100% + var(--frame) - var(--frame-w))",
              width: "var(--frame-w)",
              height: "var(--reach)",
              transformOrigin: "50% calc(var(--frame-w) / 2)",
              transform: "rotate(-45deg)",
            }}
          />
          <div
            className={SHADOW}
            style={{
              left: "50%",
              top: "calc(var(--frame-w) / 2 - var(--frame))",
              width: "var(--reach)",
              height: "calc(100% + var(--frame) * 2 - var(--frame-w))",
              transformOrigin: "0 0",
              transform: "skewY(45deg)",
            }}
          />
        </div>
        <div
          className="absolute rounded-pill"
          style={{ inset: "calc(var(--frame) * -1)", backgroundColor: "var(--illo-cabin-frame)" }}
          data-part="frame"
        />
        {/* The bezel carries the window's depth: a hard shadow on its top-left inner edge. */}
        <div
          className="absolute rounded-pill"
          style={{
            inset: "calc(var(--bezel) * -1)",
            backgroundColor: "var(--illo-cabin-wall-shade)",
            boxShadow: `inset calc(var(--bezel) * 0.8) calc(var(--bezel) * 0.8) 0 0 ${hardShadow}`,
          }}
          data-part="bezel"
        />
        <div
          className="absolute inset-0 overflow-hidden rounded-pill"
          style={{ backgroundColor: "var(--sky-bottom)" }}
          data-part="view"
        >
          {children}
        </div>
      </div>
    </div>
  );
}
