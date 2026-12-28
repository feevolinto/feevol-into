import { useEffectEvent, useLayoutEffect, useRef } from "react";

import { ANCHORED_MS, GRAB_MS, arrowPath, tipAt, wireTo } from "@/components/canvas/wirePaths";
import { AgentCursor } from "@/components/ui/AgentCursor";
import { WORLD } from "@/content/chapters";

const ENTER = "cubic-bezier(0.23, 1, 0.32, 1)";
const LEAVE_MS = 420;
const TOTAL_MS = ANCHORED_MS + LEAVE_MS;

/**
 * The Engineer pulls an arrow out of one chapter by its tip and anchors it on the next, once. It
 * lies over the chapters; Wires draws the same arrow from then on.
 */
export function WireDrag({ index, onDone }: { index: number; onDone: () => void }) {
  const arrow = useRef<SVGPathElement>(null);
  const socket = useRef<SVGCircleElement>(null);
  const anchor = useRef<SVGCircleElement>(null);
  const cursor = useRef<HTMLSpanElement>(null);
  const done = useEffectEvent(onDone);
  const wire = wireTo(index);
  const { start, end } = wire;

  useLayoutEffect(() => {
    const wire = wireTo(index);
    const hand = cursor.current!;
    const animations = [
      hand.animate(
        [
          { opacity: 0, offset: 0 },
          { opacity: 1, offset: 200 / TOTAL_MS },
          { opacity: 1, offset: 1 - 200 / TOTAL_MS },
          { opacity: 0, offset: 1 },
        ],
        { duration: TOTAL_MS, fill: "both" },
      ),
      // Pressed for as long as it holds the tip.
      hand.firstElementChild!.animate(
        [
          { scale: 1, offset: 0 },
          { scale: 1, offset: 200 / TOTAL_MS },
          { scale: 0.86, offset: GRAB_MS / TOTAL_MS },
          { scale: 0.86, offset: ANCHORED_MS / TOTAL_MS },
          { scale: 1, offset: (ANCHORED_MS + 110) / TOTAL_MS },
          { scale: 1, offset: 1 },
        ],
        { duration: TOTAL_MS, fill: "both" },
      ),
      // The free anchor waits, and answers when the arrow catches.
      anchor.current!.animate([{ opacity: 0 }, { opacity: 1 }], {
        delay: GRAB_MS,
        duration: 200,
        fill: "both",
      }),
      anchor.current!.animate(
        [
          { scale: 1, opacity: 1 },
          { scale: 2.6, opacity: 0 },
        ],
        { delay: ANCHORED_MS, duration: 380, easing: ENTER, fill: "forwards" },
      ),
      socket.current!.animate(
        [
          { scale: 0.6, opacity: 0 },
          { scale: 1, opacity: 1 },
        ],
        {
          duration: 200,
          easing: ENTER,
          fill: "both",
        },
      ),
    ];

    // The curve bends with the tip, which no CSS animation does in every browser.
    let frame = 0;
    const began = performance.now();
    function draw(now: number) {
      const time = Math.max(0, now - began);
      const tip = tipAt(wire, time);
      hand.style.transform = `translate(${tip.x}px, ${tip.y}px)`;
      arrow.current!.setAttribute("d", time < GRAB_MS ? "" : arrowPath(wire, tip));
      if (time < TOTAL_MS) frame = requestAnimationFrame(draw);
      else done();
    }
    draw(began);
    return () => {
      cancelAnimationFrame(frame);
      animations.forEach((animation) => animation.cancel());
    };
  }, [index]);

  return (
    <div aria-hidden data-wire-drag className="pointer-events-none absolute inset-0">
      <svg
        width={WORLD.width}
        height={WORLD.height}
        fill="none"
        stroke="var(--color-blue)"
        strokeWidth={5}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="absolute inset-0 max-w-none [&_circle]:origin-center [&_circle]:[transform-box:fill-box]"
      >
        <circle ref={anchor} cx={end.x} cy={end.y} r={14} fill="var(--color-bg)" />
        <path ref={arrow} />
        <circle ref={socket} cx={start.x} cy={start.y} r={8} fill="var(--color-bg)" />
      </svg>
      <span ref={cursor} className="absolute top-0 left-0 text-[1.625rem] opacity-0">
        <AgentCursor still role="engineer" className="origin-top-left" />
      </span>
    </div>
  );
}
