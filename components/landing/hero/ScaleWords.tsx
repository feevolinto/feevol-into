"use client";

import { type ReactNode, useRef, useState } from "react";

import { AgentCursor } from "@/components/ui/AgentCursor";
import { SelectionBox } from "@/components/ui/SelectionBox";
import { cn } from "@/lib/cn";

const REPLAY_AFTER_MS = 2600;

/**
 * The Designer takes the frame by its corner and drags it, words and all, out to the broken line,
 * then lets it settle: on load, and on each hover or tap. Both agents leave when it is done.
 */
export function ScaleWords({ children }: { children: ReactNode }) {
  const [run, setRun] = useState(0);
  const last = useRef(0);

  function replay() {
    const now = Date.now();
    if (now - last.current < REPLAY_AFTER_MS) return;
    last.current = now;
    setRun((current) => current + 1);
  }

  // The frame and the hand on its corner share one delay, so they never part.
  const drag = run === 0 ? "[--delay:650ms]" : "[--delay:300ms]";
  return (
    <span className="relative inline-block" onPointerEnter={replay}>
      <span key={`frame-${run}`} className={cn("block origin-top-left drag-frame", drag)}>
        <SelectionBox className="px-[0.12em]">{children}</SelectionBox>
      </span>
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-x-[0.19em] top-0 -bottom-[0.17em] enter border-2 border-dashed border-blue"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-x-[0.4em] top-0 -bottom-[0.37em] enter border-2 border-dashed border-blue"
      />
      <span className="pointer-events-none absolute inset-0 leave">
        <AgentCursor
          role="engineer"
          className="absolute top-[128%] -left-[10%] enter text-sm [--delay:450ms] [--from-x:-7rem] [--from-y:3rem] lg:top-1/2 lg:-left-[34%] lg:text-base"
        />
      </span>
      <span
        key={`hand-${run}`}
        className={cn("pointer-events-none absolute inset-0 leave", run > 0 && "[--leave:2100ms]")}
      >
        <span className={cn("absolute inset-0 drag-corner", drag)}>
          <AgentCursor
            role="designer"
            still
            className="absolute top-full left-full enter text-sm [--from-x:4rem] [--from-y:3rem] lg:text-base"
          />
        </span>
      </span>
    </span>
  );
}
