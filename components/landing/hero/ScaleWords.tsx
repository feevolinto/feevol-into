"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

import { AgentCursor } from "@/components/ui/AgentCursor";
import { SelectionBox } from "@/components/ui/SelectionBox";
import { cn } from "@/lib/cn";

/** A whole run: taking hold, out, 3 seconds there, and back. */
const RUN_MS = 6300;
const INTRO_MS = 2500;

/**
 * The Designer takes the frame by its corner and drags it, words and all, out to the broken line,
 * holds it there for 3 seconds and drags it back: on load, and on each hover or
 * tap. Both agents leave when it is done.
 */
export function ScaleWords({ children }: { children: ReactNode }) {
  const [run, setRun] = useState(0);
  const last = useRef(0);

  useEffect(() => {
    // The first run waits for the intro.
    const wait = document.documentElement.dataset.intro ? INTRO_MS : 0;
    last.current = Date.now() + wait;
  }, []);

  function replay() {
    const now = Date.now();
    if (now - last.current < RUN_MS) return;
    last.current = now;
    setRun((current) => current + 1);
  }

  // The frame and the hand on its corner share one delay, so they never part.
  const drag = run === 0 ? "[--delay:1100ms]" : "[--delay:700ms]";
  return (
    <span className="relative inline-block enter" onPointerEnter={replay}>
      <span key={`frame-${run}`} className={cn("block origin-top drag-frame", drag)}>
        <SelectionBox className="px-[0.12em]">{children}</SelectionBox>
      </span>
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-x-[4%] top-0 -bottom-[8%] enter border-2 border-dashed border-blue"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-x-[8%] top-0 -bottom-[16%] enter border-2 border-dashed border-blue"
      />
      <span className="pointer-events-none absolute inset-0 leave [--leave:6100ms]">
        <AgentCursor
          role="engineer"
          className="absolute top-[128%] -left-[10%] enter text-sm [--delay:450ms] [--from-x:-7rem] [--from-y:3rem] lg:top-1/2 lg:-left-[34%] lg:text-base"
        />
      </span>
      <span
        key={`hand-${run}`}
        className={cn(
          "pointer-events-none absolute inset-0 leave",
          run === 0 ? "[--leave:6100ms]" : "[--leave:5700ms]",
        )}
      >
        <span className={cn("absolute inset-0 drag-corner", drag)}>
          <AgentCursor
            role="designer"
            still
            // The name keeps off the line below, and inside a phone's screen.
            className="absolute top-full left-full enter text-sm [--from-x:4rem] [--from-y:3rem] lg:text-base max-sm:[&_[data-name]]:-ml-[4em] sm:[&_[data-name]]:-mt-[1.7em] sm:[&_[data-name]]:ml-[1.8em]"
          />
        </span>
      </span>
    </span>
  );
}
