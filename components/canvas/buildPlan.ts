import { CHAPTER_SIZE } from "@/content/chapters";

export type Box = { x: number; y: number; width: number; height: number };
export type Offset = { x: number; y: number };

/** One drag. The times are milliseconds into the scene. */
export type Job = {
  /** Index of the group it carries. */
  group: number;
  /** How far from its place the group lies before it is picked up. */
  from: Offset;
  /** The agent sets off. */
  start: number;
  /** It takes hold. */
  grab: number;
  /** It begins to pull. */
  pull: number;
  /** The group is in its place. */
  drop: number;
};

export type BuildPlan = {
  /** What is carried together: a box, and the indexes of the pieces in it. */
  groups: { box: Box; members: number[] }[];
  /** One list of jobs for each agent. */
  agents: Job[][];
  /** Everything is in place and the agents have gone. */
  end: number;
};

/** More pieces than this are carried several at a time, so no chapter takes long. */
const MOST_GROUPS = 8;
/** Uneven, so the agents do not move in step. */
const STARTS = [0, 170, 300, 460];
const TRAVEL_MS = 380;
const GRAB_MS = 110;
const DRAG_MS = 680;
const LET_GO_MS = 90;
export const LEAVE_MS = 260;

const REACH = 300;
/** Room round a chapter, short of the chapters beside it. */
const ROOM = { left: -330, top: -310, right: 330, bottom: 310 };

/** Where an agent holds what it carries: near the lower right corner. */
export function holdOf({ x, y, width, height }: Box): Offset {
  return { x: x + width - Math.min(24, width / 4), y: y + height - Math.min(24, height / 4) };
}

function around(a: Box, b: Box): Box {
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  return {
    x,
    y,
    width: Math.max(a.x + a.width, b.x + b.width) - x,
    height: Math.max(a.y + a.height, b.y + b.height) - y,
  };
}

const area = ({ width, height }: Box) => width * height;

/** Joins the pieces that sit closest together until there are few enough. */
function gather(boxes: readonly Box[]): BuildPlan["groups"] {
  const groups = boxes.map((box, index) => ({ box, members: [index] }));
  while (groups.length > MOST_GROUPS) {
    let best = { cost: Infinity, a: 0, b: 1 };
    groups.forEach((first, a) =>
      groups.forEach((second, b) => {
        if (b <= a) return;
        const cost = area(around(first.box, second.box)) - area(first.box) - area(second.box);
        if (cost < best.cost) best = { cost, a, b };
      }),
    );
    const [joined] = groups.splice(best.b, 1);
    const into = groups[best.a]!;
    into.box = around(into.box, joined!.box);
    into.members.push(...joined!.members);
  }
  return groups;
}

/** Pieces this near the middle come straight from above or below, clear of those beside them. */
const MIDDLE = 220;

/**
 * Where a group waits: outwards from the middle of the chapter for a free hand, or as close as it
 * can be to the hand that takes it next, so that hand need not cross the chapter with nothing in it.
 */
function startOf(box: Box, hand?: Offset): { from: Offset; travel: number } {
  const across = box.x + box.width / 2 - CHAPTER_SIZE.width / 2;
  const down = box.y + box.height / 2 - CHAPTER_SIZE.height / 2;
  const outwards = Math.atan2(down, Math.abs(across) < MIDDLE ? 0 : across);
  const hold = holdOf(box);
  let best = { cost: Infinity, travel: 0, from: { x: 0, y: 0 } };
  for (const turn of [0, 1, -1, 2, -2, 3, -3, 4]) {
    const angle = outwards + (turn * Math.PI) / 4;
    const x = Math.cos(angle) * REACH;
    const y = Math.sin(angle) * REACH;
    const spill =
      Math.max(0, ROOM.left - (box.x + x)) +
      Math.max(0, ROOM.top - (box.y + y)) +
      Math.max(0, box.x + box.width + x - CHAPTER_SIZE.width - ROOM.right) +
      Math.max(0, box.y + box.height + y - CHAPTER_SIZE.height - ROOM.bottom);
    const travel = hand ? Math.hypot(hold.x + x - hand.x, hold.y + y - hand.y) : 0;
    const cost = spill * 4 + travel;
    if (cost < best.cost) best = { cost, travel, from: { x, y } };
  }
  return best;
}

/** Who drags what, from where and when. */
export function planBuild(boxes: readonly Box[], crewSize: number): BuildPlan {
  const groups = gather(boxes);
  const waiting = groups
    .map(({ box }, group) => ({ box, group }))
    .sort((a, b) => a.box.y + a.box.x / 2 - (b.box.y + b.box.x / 2));
  const agents: Job[][] = Array.from({ length: Math.min(crewSize, groups.length) }, () => []);
  const hands: Offset[] = [];

  for (let turn = 0; waiting.length > 0; turn++) {
    const agent = turn % agents.length;
    const jobs = agents[agent]!;
    const hand = hands[agent];
    // The first in reading order, after that whatever is nearest.
    let pick = 0;
    if (hand) {
      const travels = waiting.map(({ box }) => startOf(box, hand).travel);
      pick = travels.indexOf(Math.min(...travels));
    }
    const [{ box, group }] = waiting.splice(pick, 1) as [(typeof waiting)[number]];
    const { from } = startOf(box, hand);
    const last = jobs.at(-1);
    const start = last ? last.drop + LET_GO_MS : STARTS[agent % STARTS.length]!;
    const grab = start + TRAVEL_MS;
    const pull = grab + GRAB_MS;
    jobs.push({ group, from, start, grab, pull, drop: pull + DRAG_MS });
    hands[agent] = holdOf(box);
  }

  const lastDrop = Math.max(0, ...agents.map((jobs) => jobs.at(-1)?.drop ?? 0));
  return { groups, agents, end: lastDrop + LET_GO_MS + LEAVE_MS };
}
