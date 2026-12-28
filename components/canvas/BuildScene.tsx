import { useEffectEvent, useLayoutEffect, useRef } from "react";

import type { Piece } from "@/components/canvas/pieces";
import { AgentCursor } from "@/components/ui/AgentCursor";
import type { AgentRole } from "@/lib/tone";

const BUILD_MS = 1500;
const PLACE_MS = 250;
const FIRST_PIECE = 0.3;
const LAST_PIECE = 0.8;

const crew: readonly { role: AgentRole; label?: string }[] = [
  { role: "designer", label: "Designer: laying it out" },
  { role: "engineer", label: "Engineer: wiring it" },
  { role: "solutions" },
  { role: "community" },
];

/** When a piece lands, as a fraction of the scene. */
function landsAt(index: number, count: number) {
  return FIRST_PIECE + ((LAST_PIECE - FIRST_PIECE) * index) / Math.max(1, count - 1);
}

function placePiece({ element }: Piece, at: number): Animation[] {
  const timing: KeyframeAnimationOptions = {
    delay: at * BUILD_MS,
    duration: PLACE_MS,
    easing: "cubic-bezier(0.23, 1, 0.32, 1)",
    fill: "backwards",
  };
  return [
    element.animate([{ opacity: 0 }, {}], timing),
    // Added to the piece's own `translate`, which may be what positions it.
    element.animate([{ translate: "0 28px" }, { translate: "0 0" }], {
      ...timing,
      composite: "add",
    }),
  ];
}

function sketchOutline(outline: Element, index: number, at: number): Animation {
  const start = Math.min(0.02 + index * 0.02, at - 0.1);
  return outline.animate(
    [
      { opacity: 0, offset: 0 },
      { opacity: 0, offset: start },
      { opacity: 1, offset: start + 0.08 },
      { opacity: 1, offset: at },
      { opacity: 0, offset: at + 0.1 },
      { opacity: 0, offset: 1 },
    ],
    { duration: BUILD_MS, fill: "both" },
  );
}

/**
 * Four stops for an agent, as the pieces land. Each starts at its own part of the chapter, so all
 * of them keep moving, however few pieces there are, and no two meet.
 */
function routeOf(agent: number, pieces: readonly Piece[]) {
  const apart = Math.max(1, Math.floor(pieces.length / crew.length));
  return [0, 1, 2, 3].map((stop) => {
    const landing = Math.round((stop * (pieces.length - 1)) / 3);
    return {
      piece: pieces[(landing + agent * apart) % pieces.length]!,
      at: FIRST_PIECE + ((LAST_PIECE - FIRST_PIECE) * stop) / 3,
    };
  });
}

/** From piece to piece, holding each by its lower right part. */
function moveCursor(cursor: Element, route: { piece: Piece; at: number }[]): Animation {
  const hold = ({ x, y, width, height }: Piece, drop = 0) =>
    `translate(${x + width * 0.6}px, ${y + height * 0.6 + drop}px)`;
  const first = route[0]!.piece;
  const last = route.at(-1)!.piece;
  return cursor.animate(
    [
      { opacity: 0, transform: hold(first, 160), offset: 0 },
      { opacity: 1, transform: hold(first), offset: 0.15 },
      ...route.map(({ piece, at }) => ({
        opacity: 1,
        transform: hold(piece),
        offset: at,
        easing: "cubic-bezier(0.77, 0, 0.175, 1)",
      })),
      { opacity: 1, transform: hold(last), offset: 0.92 },
      { opacity: 0, transform: hold(last), offset: 1 },
    ],
    { duration: BUILD_MS, easing: "linear", fill: "both" },
  );
}

/** The agents sketch a chapter's outlines and put its pieces in place, once. */
export function BuildScene({ pieces, onDone }: { pieces: readonly Piece[]; onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const done = useEffectEvent(onDone);

  useLayoutEffect(() => {
    const outlines = root.current!.querySelectorAll("[data-outline]");
    const cursors = root.current!.querySelectorAll("[data-cursor]");
    const times = pieces.map((_, index) => landsAt(index, pieces.length));
    const animations = [
      ...pieces.flatMap((piece, index) => placePiece(piece, times[index]!)),
      ...pieces.map((_, index) => sketchOutline(outlines[index]!, index, times[index]!)),
      ...[...cursors].map((cursor, agent) => moveCursor(cursor, routeOf(agent, pieces))),
    ];
    const timer = setTimeout(done, BUILD_MS);
    return () => {
      clearTimeout(timer);
      animations.forEach((animation) => animation.cancel());
    };
  }, [pieces]);

  return (
    <div ref={root} aria-hidden className="pointer-events-none absolute inset-0">
      {pieces.map(({ x, y, width, height, text }, index) => (
        <span
          key={index}
          data-outline
          className={
            text
              ? "absolute rounded-lg bg-raise"
              : "absolute rounded-lg border-2 border-dashed border-mute"
          }
          style={{ left: x, top: y, width, height }}
        />
      ))}
      {crew.slice(0, pieces.length).map(({ role, label }) => (
        <span key={role} data-cursor className="absolute top-0 left-0 text-[1.625rem]">
          <AgentCursor role={role} label={label} />
        </span>
      ))}
    </div>
  );
}
