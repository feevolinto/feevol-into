import { a11yProps, cx, type IllustrationProps } from "./shared";

/**
 * JetEngine (FI-016): a flat turbofan with its cowl cut away, air moving left to
 * right: fan, compressor, combustor, turbine, exhaust cone. The combustor is the
 * one amber part. See illustrations/README.md.
 */

export const JET_ENGINE_VIEWBOX = { width: 960, height: 480 } as const;

/** Centre line of the engine. */
const AXIS = 230;

const COWL =
  "M150 96H600C700 96 792 146 842 198V262C792 314 700 364 600 364H150C122 364 108 338 108 306V154C108 122 122 96 150 96Z";
const CUT_EDGE = "M158 120H594C676 120 748 160 800 204V256C748 300 676 340 594 340H158Z";
const INSIDE = "M168 130H590C668 130 738 168 790 209V251C738 292 668 330 590 330H168Z";

const bar = (x: number, half: number, width: number) => ({
  x,
  y: AXIS - half,
  width,
  height: half * 2,
  rx: width / 2,
});

const COMPRESSOR = [80, 72, 64, 56, 49, 43].map((half, index) => bar(300 + index * 28, half, 12));
const TURBINE = [44, 54, 64].map((half, index) => bar(618 + index * 30, half, 14));

export function JetEngine({ title, className }: IllustrationProps) {
  return (
    <svg
      className={cx("block", className)}
      viewBox={`0 0 ${JET_ENGINE_VIEWBOX.width} ${JET_ENGINE_VIEWBOX.height}`}
      data-illustration="jet-engine"
      {...a11yProps(title)}
    >
      {/* Hard shadow: the cowl's outline swept 80 units down and to the right. It ends inside the
          viewBox with the cowl's own round end, so nothing is cut off by the box. */}
      <g style={{ opacity: "var(--illo-shadow-opacity)" }} data-part="shadow">
        <path
          d="M240 230H710L790 310H320Z"
          fill="var(--shadow)"
          stroke="var(--shadow)"
          strokeWidth="264"
          strokeLinejoin="round"
        />
      </g>
      <g data-part="pylon">
        <path d="M352 96L410 34H664L612 96Z" fill="var(--illo-plane-shade)" />
      </g>
      <g data-part="cowl">
        <path d={COWL} fill="var(--illo-plane-shade)" />
        <path d={CUT_EDGE} fill="var(--illo-plane)" />
        <path d={INSIDE} fill="var(--illo-engine-inside)" />
      </g>
      <g data-part="core">
        <rect x="236" y={AXIS - 8} width="520" height="16" fill="var(--illo-plane-shade)" />
        <path
          d={`M716 ${AXIS - 30}L872 ${AXIS}L716 ${AXIS + 30}Z`}
          fill="var(--illo-plane-shade)"
        />
      </g>
      <g data-part="fan">
        <rect {...bar(232, 94, 24)} fill="var(--brand)" />
        <path d={`M232 ${AXIS - 34}Q168 ${AXIS} 232 ${AXIS + 34}Z`} fill="var(--illo-plane)" />
      </g>
      <g data-part="compressor">
        {COMPRESSOR.map((props, index) => (
          <rect
            key={props.x}
            {...props}
            fill={index % 2 ? "var(--illo-plane-shade)" : "var(--illo-plane)"}
          />
        ))}
      </g>
      <g data-part="combustor" fill="var(--accent)">
        <rect x="492" y={AXIS - 62} width="96" height="30" rx="15" />
        <rect x="492" y={AXIS + 32} width="96" height="30" rx="15" />
      </g>
      <g data-part="turbine" fill="var(--brand)">
        {TURBINE.map((props) => (
          <rect key={props.x} {...props} />
        ))}
      </g>
    </svg>
  );
}
