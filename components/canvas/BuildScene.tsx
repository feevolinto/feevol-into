import { type CSSProperties, useEffectEvent, useLayoutEffect, useMemo, useRef } from "react";

import { type Job, LEAVE_MS, holdOf, planBuild } from "@/components/canvas/buildPlan";
import type { Piece } from "@/components/canvas/pieces";
import { AgentCursor } from "@/components/ui/AgentCursor";
import { SelectionBox } from "@/components/ui/SelectionBox";
import { CHAPTER_SIZE } from "@/content/chapters";
import { type AgentRole, agentRoles, toneVar } from "@/lib/tone";

/** A hand's pace: it eases off and settles. What is carried must use the same one. */
const DRAG = "cubic-bezier(0.5, 0, 0.15, 1)";
const TRAVEL = "cubic-bezier(0.5, 0, 0.2, 1)";
const ENTER = "cubic-bezier(0.23, 1, 0.32, 1)";

const crew: readonly { role: AgentRole; label?: string }[] = [
  { role: "designer", label: "Designer: laying it out" },
  { role: "engineer", label: "Engineer: wiring it" },
  { role: "solutions" },
  { role: "community" },
];

/** Further than this an empty hand fades over instead of crossing the chapter. In world units. */
const FAR = 260;

/** Connects the others, so it is not dragged: it fades in once they are in place. */
function isBackdrop({ width, height }: Piece) {
  return width * height > (CHAPTER_SIZE.width * CHAPTER_SIZE.height) / 3;
}

/** The piece's own `translate`, which may be what positions it, moved by an offset. */
function shifted(own: string, x: number, y: number) {
  const [ownX = "0px", ownY = "0px"] = own === "none" ? [] : own.split(" ");
  return `calc(${ownX} + ${x}px) calc(${ownY} + ${y}px)`;
}

/** Lies where it was left until the agent pulls it into place. */
function dragPiece({ element }: Piece, { from, grab, pull, drop }: Job): Animation[] {
  const own = getComputedStyle(element).translate || "none";
  return [
    element.animate([{ opacity: 0 }, {}], {
      delay: grab - 260,
      duration: 260,
      easing: ENTER,
      fill: "backwards",
    }),
    // Not `composite: "add"`: browsers run that on the main thread, and it stutters.
    element.animate(
      [{ translate: shifted(own, from.x, from.y) }, { translate: shifted(own, 0, 0) }],
      { delay: pull, duration: drop - pull, easing: DRAG, fill: "backwards" },
    ),
  ];
}

/** The selection round what is carried. It moves exactly as the pieces do. */
function dragFrame(frame: Element, { from, grab, pull, drop }: Job): Animation[] {
  return [
    frame.animate([{ opacity: 0 }, { opacity: 1 }], {
      delay: grab,
      duration: 80,
      fill: "forwards",
    }),
    frame.animate([{ transform: `translate(${from.x}px, ${from.y}px)` }, { transform: "none" }], {
      delay: pull,
      duration: drop - pull,
      easing: DRAG,
      fill: "both",
    }),
    frame.animate([{ opacity: 1 }, { opacity: 0 }], {
      delay: drop + 60,
      duration: 180,
      fill: "forwards",
    }),
  ];
}

/** The place a group is meant for, until it is there. */
function showSlot(slot: Element, index: number, { drop }: Job): Animation[] {
  return [
    slot.animate([{ opacity: 0 }, { opacity: 1 }], {
      delay: index * 35,
      duration: 200,
      fill: "both",
    }),
    slot.animate([{ opacity: 1 }, { opacity: 0 }], {
      delay: drop,
      duration: 160,
      fill: "forwards",
    }),
  ];
}

function moveCursor(cursor: Element, jobs: readonly Job[], holds: { x: number; y: number }[]) {
  const total = jobs.at(-1)!.drop + LEAVE_MS;
  const at = (x: number, y: number) => `translate(${x}px, ${y}px)`;
  const moves: Keyframe[] = [];
  const presses: Keyframe[] = [{ scale: 1, offset: 0 }];
  const shows: Keyframe[] = [{ opacity: 0, offset: 0 }];

  jobs.forEach(({ from, start, grab, pull, drop }, index) => {
    const { x, y } = holds[index]!;
    const taken = at(x + from.x, y + from.y);
    if (index === 0) moves.push({ transform: at(x + from.x + 30, y + from.y + 40), offset: 0 });
    // Resting where the last group was dropped, or not here yet.
    const resting = moves.at(-1)!.transform as string;
    moves.push(
      { transform: resting, offset: start / total, easing: TRAVEL },
      { transform: taken, offset: grab / total },
      { transform: taken, offset: pull / total, easing: DRAG },
      { transform: at(x, y), offset: drop / total },
    );
    const before = holds[index - 1];
    if (!before) {
      shows.push({ opacity: 0, offset: start / total }, { opacity: 1, offset: grab / total });
    } else if (Math.hypot(x + from.x - before.x, y + from.y - before.y) > FAR) {
      const part = (grab - start) / 3;
      shows.push(
        { opacity: 1, offset: start / total },
        { opacity: 0, offset: (start + part) / total },
        { opacity: 0, offset: (grab - part) / total },
        { opacity: 1, offset: grab / total },
      );
    }
    presses.push(
      { scale: 1, offset: grab / total },
      { scale: 0.86, offset: pull / total },
      { scale: 0.86, offset: drop / total },
      { scale: 1, offset: Math.min(1, (drop + 90) / total) },
    );
  });
  moves.push({ transform: moves.at(-1)!.transform, offset: 1 });
  presses.push({ scale: 1, offset: 1 });
  shows.push({ opacity: 1, offset: 1 - 200 / total }, { opacity: 0, offset: 1 });

  return [
    cursor.animate(moves, { duration: total, fill: "both" }),
    cursor.firstElementChild!.animate(presses, { duration: total, fill: "both" }),
    cursor.animate(shows, { duration: total, fill: "both" }),
  ];
}

/** The agents drag a chapter's pieces into place, a few at a time, once. */
export function BuildScene({ pieces, onDone }: { pieces: readonly Piece[]; onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const done = useEffectEvent(onDone);
  const { carried, backdrops, plan } = useMemo(() => {
    const carried = pieces.filter((piece) => !isBackdrop(piece));
    return {
      carried,
      backdrops: pieces.filter(isBackdrop),
      plan: planBuild(carried, crew.length),
    };
  }, [pieces]);

  useLayoutEffect(() => {
    const slots = root.current!.querySelectorAll("[data-slot]");
    const frames = root.current!.querySelectorAll("[data-frame]");
    const cursors = root.current!.querySelectorAll("[data-cursor]");
    const animations = plan.agents.flatMap((jobs, agent) => [
      ...jobs.flatMap((job) => [
        ...plan.groups[job.group]!.members.flatMap((piece) => dragPiece(carried[piece]!, job)),
        ...dragFrame(frames[job.group]!, job),
        ...showSlot(slots[job.group]!, job.group, job),
      ]),
      ...moveCursor(
        cursors[agent]!,
        jobs,
        jobs.map(({ group }) => holdOf(plan.groups[group]!.box)),
      ),
    ]);
    for (const { element } of backdrops) {
      animations.push(
        element.animate([{ opacity: 0 }, {}], {
          delay: plan.end - 500,
          duration: 500,
          easing: ENTER,
          fill: "backwards",
        }),
      );
    }
    const timer = setTimeout(done, plan.end);
    return () => {
      clearTimeout(timer);
      animations.forEach((animation) => animation.cancel());
    };
  }, [plan, carried, backdrops]);

  const roleOf = (group: number) =>
    crew[plan.agents.findIndex((jobs) => jobs.some((job) => job.group === group))]!.role;

  return (
    <div ref={root} aria-hidden className="pointer-events-none absolute inset-0">
      {plan.groups.map(({ box: { x, y, width, height } }, group) => {
        const place = { left: x, top: y, width, height };
        const color = toneVar(agentRoles[roleOf(group)].tone);
        return (
          <div key={group}>
            <span
              data-slot
              className="absolute rounded-lg border-2 border-dashed border-mute opacity-0"
              style={place}
            />
            <span
              data-frame
              className="absolute opacity-0"
              style={{ ...place, "--selection": color } as CSSProperties}
            >
              <SelectionBox className="size-full" />
            </span>
          </div>
        );
      })}
      {plan.agents.map((_, agent) => {
        const { role, label } = crew[agent]!;
        return (
          <span key={role} data-cursor className="absolute top-0 left-0 text-[1.625rem] opacity-0">
            <AgentCursor still role={role} label={label} className="origin-top-left" />
          </span>
        );
      })}
    </div>
  );
}
