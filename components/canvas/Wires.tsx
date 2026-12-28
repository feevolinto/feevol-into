import { type ChapterId, WORLD, chapters } from "@/content/chapters";

const PITCH = 1960;

/** Start and end of each curve along x, from the design. The fourth wire drops straight down. */
const curves: readonly [number, number][] = [
  [1648, 2257],
  [3724, 4218],
  [5681, 6114],
  [6910, 6910],
  [6104, 5800],
  [4099, 3877],
  [2100, 1792],
];

type Wire = { dotted: string; start: [number, number]; curve: string; head: string };

/** Between two stops: a dotted line, and a curve once the second one is built. */
function wireTo(index: number): Wire {
  const [from, to] = curves[index]!;
  const middle = (from + to) / 2;
  if (index < 3) {
    const x = PITCH * index;
    return {
      dotted: `M${x + (index === 0 ? 1698 : 1840)} 730H${x + 2180}`,
      start: [from, 690],
      curve: `C${middle} 690 ${middle} 330 ${to} 330`,
      head: `M${to - 20} 310l20 20-20 20`,
    };
  }
  if (index === 3) {
    return {
      dotted: `M${from} 1244V1540`,
      start: [from, 1240],
      curve: "V1500",
      head: `M${from - 20} 1480l20 20 20-20`,
    };
  }
  const x = PITCH * (index - 4);
  return {
    dotted: `M${6097 - x} 2050H${5760 - x}`,
    start: [from, 1650],
    curve: `C${middle} 1650 ${middle} 2010 ${to} 2010`,
    head: `M${to + 20} 1990l-20 20 20 20`,
  };
}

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

/** Joins the chapters in story order, with small drawings in the gaps. */
export function Wires({ built }: { built: ReadonlySet<ChapterId> }) {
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
        const { dotted, start, curve, head } = wireTo(index);
        return built.has(id) ? (
          <g key={id} stroke="var(--color-blue)" strokeWidth={5}>
            <path d={`M${start}${curve}${head}`} />
            <circle cx={start[0]} cy={start[1]} r={8} fill="var(--color-bg)" />
          </g>
        ) : (
          <path
            key={id}
            d={dotted}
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
