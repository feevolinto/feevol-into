"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

import { AgentCursor } from "@/components/ui/AgentCursor";
import { SelectionBox } from "@/components/ui/SelectionBox";
import { cn } from "@/lib/cn";

/** A whole run of the Designer's: taking hold, out, 3 seconds there, and back. */
const RUN_MS = 6300;
/** On load the Engineer draws the outlines first. */
const FIRST_RUN_MS = 8500;
const INTRO_MS = 2500;

/** What the hands hold on to. The names keep off the line below, and inside a phone's screen. */
const corner =
  "absolute top-full left-full enter text-sm [--from-x:4rem] [--from-y:3rem] lg:text-base max-sm:[&_[data-name]]:-ml-[4em] sm:[&_[data-name]]:-mt-[1.7em] sm:[&_[data-name]]:ml-[1.8em]";

/**
 * On load the Engineer draws the two broken lines and leaves. Then the Designer takes the frame by
 * its corner and drags it, words and all, out to them, holds it there for 3 seconds, drags it back
 * and leaves. A hover or a tap calls the Designer again.
 */
export function ScaleWords({ children }: { children: ReactNode }) {
  const [run, setRun] = useState(0);
  const busyUntil = useRef(0);

  useEffect(() => {
    // The first run waits for the intro.
    const wait = document.documentElement.dataset.intro ? INTRO_MS : 0;
    busyUntil.current = Date.now() + wait + FIRST_RUN_MS;
  }, []);

  function replay() {
    const now = Date.now();
    if (now < busyUntil.current) return;
    busyUntil.current = now + RUN_MS;
    setRun((current) => current + 1);
  }

  // The frame and the hand on its corner share one delay, so they never part.
  const drag = run === 0 ? "[--delay:3350ms]" : "[--delay:700ms]";
  return (
    <span className="relative inline-block enter" onPointerEnter={replay}>
      <span key={`frame-${run}`} className={cn("block origin-top drag-frame", drag)}>
        <SelectionBox className="px-[0.12em]">{children}</SelectionBox>
      </span>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 enter [--delay:950ms] [--from-y:0rem]"
      >
        <span className="absolute -inset-x-[4%] top-0 -bottom-[8%] draw-outline border-2 border-dashed border-blue [--delay:1000ms]" />
        <span className="absolute -inset-x-[8%] top-0 -bottom-[16%] draw-outline-outer border-2 border-dashed border-blue [--delay:1000ms]" />
      </span>
      <span className="pointer-events-none absolute inset-0 leave [--leave:2400ms]">
        <span className="absolute -inset-x-[8%] top-0 -bottom-[16%] draw-outline-outer [--delay:1000ms]">
          <AgentCursor role="engineer" still className={cn(corner, "[--delay:350ms]")} />
        </span>
      </span>
      <span
        key={`hand-${run}`}
        className={cn(
          "pointer-events-none absolute inset-0 leave",
          run === 0 ? "[--leave:8200ms]" : "[--leave:5700ms]",
        )}
      >
        <span className={cn("absolute inset-0 drag-corner", drag)}>
          <AgentCursor
            role="designer"
            still
            className={cn(corner, run === 0 && "[--delay:2650ms]")}
          />
        </span>
      </span>
    </span>
  );
}
