import { arrowPath, wireTo } from "@/components/canvas/wirePaths";
import { type ChapterId, WORLD, chapters } from "@/content/chapters";

const sparkle = "M0-28Q4-4 28 0Q4 4 0 28Q-4 4-28 0Q-4-4 0-28Z";
const squiggle = "M-54 8Q-36-16-18 0T18 0T54-6";
const code = "M-18-18-36 0-18 18M18-18 36 0 18 18M6-22-6 22";
const plus = "M0-14V14M-14 0H14";
const ring = "M-16 0A16 16 0 1 0 16 0A16 16 0 1 0-16 0Z";
const spiral = "M0 2A5 5 0 1 1 8-4A13 13 0 1 1-13-4A20 20 0 1 1 12 18";

const doodles: readonly { d: string; x: number; y: number; stroke?: string }[] = [
  { d: sparkle, x: 2021, y: 873 },
  { d: code, x: 3989, y: 867 },
  { d: plus, x: 5927, y: 858, stroke: "var(--color-lime)" },
  { d: sparkle, x: 152, y: 1448 },
  { d: squiggle, x: 2036, y: 1433 },
  { d: ring, x: 3960, y: 1438, stroke: "var(--color-pink)" },
  { d: spiral, x: 5935, y: 1453 },
  { d: squiggle, x: 7799, y: 1428 },
  { d: code, x: 5950, y: 2253 },
  { d: sparkle, x: 3980, y: 2258 },
  { d: plus, x: 2005, y: 2243, stroke: "var(--color-sky)" },
];

type WiresProps = {
  built: ReadonlySet<ChapterId>;
  /** Arrows still in the Engineer's hand, see WireDrag. */
  dragged: readonly ChapterId[];
};

/** Joins the chapters in story order, with small drawings in the gaps. */
export function Wires({ built, dragged }: WiresProps) {
  return (
    <svg
      aria-hidden
      width={WORLD.width}
      height={WORLD.height}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="pointer-events-none absolute inset-0 max-w-none"
    >
      {chapters.map(({ id }, index) => {
        if (dragged.includes(id)) return null;
        const wire = wireTo(index);
        return built.has(id) ? (
          <g key={id} stroke="var(--color-blue)" strokeWidth={5}>
            <path d={arrowPath(wire)} />
            <circle cx={wire.start.x} cy={wire.start.y} r={8} fill="var(--color-bg)" />
          </g>
        ) : (
          <path
            key={id}
            d={wire.dotted}
            stroke="var(--color-mute)"
            strokeWidth={7}
            strokeDasharray="0 25"
          />
        );
      })}
      <g stroke="var(--color-mute)" strokeWidth={4} opacity={0.6}>
        {doodles.map(({ d, x, y, stroke }) => (
          <path key={`${x}`} d={d} transform={`translate(${x} ${y})`} stroke={stroke} />
        ))}
      </g>
    </svg>
  );
}
