export type Point = { x: number; y: number };
/** Which way the arrow points where it ends. */
type Direction = "right" | "down" | "left";
export type Wire = { dotted: string; start: Point; end: Point; direction: Direction };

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

/** The wire that leads to a chapter: a dotted line, and an arrow once the chapter is built. */
export function wireTo(index: number): Wire {
  const [from, to] = curves[index]!;
  if (index < 3) {
    const x = PITCH * index;
    return {
      dotted: `M${x + (index === 0 ? 1698 : 1840)} 730H${x + 2180}`,
      start: { x: from, y: 690 },
      end: { x: to, y: 330 },
      direction: "right",
    };
  }
  if (index === 3) {
    return {
      dotted: `M${from} 1244V1540`,
      start: { x: from, y: 1240 },
      end: { x: to, y: 1500 },
      direction: "down",
    };
  }
  const x = PITCH * (index - 4);
  return {
    dotted: `M${6097 - x} 2050H${5760 - x}`,
    start: { x: from, y: 1650 },
    end: { x: to, y: 2010 },
    direction: "left",
  };
}

const heads: Record<Direction, string> = {
  right: "m-20-20l20 20-20 20",
  down: "m-20-20l20 20 20-20",
  left: "m20-20l-20 20 20 20",
};

/** The arrow from its start to wherever its tip is. It bends anew as the tip moves. */
export function arrowPath({ start, end, direction }: Wire, tip: Point = end): string {
  const middle =
    direction === "down"
      ? `${start.x} ${(start.y + tip.y) / 2} ${tip.x} ${(start.y + tip.y) / 2}`
      : `${(start.x + tip.x) / 2} ${start.y} ${(start.x + tip.x) / 2} ${tip.y}`;
  return `M${start.x} ${start.y}C${middle} ${tip.x} ${tip.y}${heads[direction]}`;
}

/** The hand takes hold of the start. */
export const GRAB_MS = 320;
const PULL_MS = 1050;
/** Just short of the anchor, before it catches. */
const HOVER_MS = 90;
const SNAP_MS = 130;
export const ANCHORED_MS = GRAB_MS + PULL_MS + HOVER_MS + SNAP_MS;

/** How far from the anchor the tip is when the anchor pulls it in. */
const CATCH = 44;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const part = (time: number, from: number, length: number) =>
  Math.min(1, Math.max(0, (time - from) / length));
const mix = (a: Point, b: Point, t: number): Point => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
});

/** Where the tip is at a time: carried in a loose arc to just beside the anchor, then caught. */
export function tipAt({ start, end, direction }: Wire, time: number): Point {
  const back = { right: [-1, 0.6], down: [0.6, -1], left: [1, 0.6] }[direction] as [number, number];
  const beside = { x: end.x + back[0] * CATCH, y: end.y + back[1] * CATCH };
  const pulled = easeInOut(part(time, GRAB_MS, PULL_MS));
  const sway = Math.sin(pulled * Math.PI) * 55;
  const carried = mix(start, beside, pulled);
  const loose =
    direction === "down"
      ? { x: carried.x + sway, y: carried.y }
      : { x: carried.x, y: carried.y + sway };
  return mix(loose, end, easeOut(part(time, ANCHORED_MS - SNAP_MS, SNAP_MS)));
}
