"use client";

import { type ReactNode, useRef, useState } from "react";

import { AgentCursor } from "@/components/ui/AgentCursor";
import { SelectionBox } from "@/components/ui/SelectionBox";
import { cn } from "@/lib/cn";

const REPLAY_AFTER_MS = 1800;

/**
 * The words grow out to the broken lines and settle in their frame, which stays still: on load,
 * and on each hover or tap. The two agents leave once the page is built.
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

  return (
    <span className="relative inline-block" onPointerEnter={replay}>
      <SelectionBox className="enter px-[0.12em] [--delay:120ms]">
        <span
          key={run}
          className={cn("inline-block origin-top scale-words", run === 0 && "[--delay:500ms]")}
        >
          {children}
        </span>
        <span
          aria-hidden
          className="absolute -inset-x-[0.19em] top-0 -bottom-[0.17em] border-2 border-dashed border-blue"
        />
        <span
          aria-hidden
          className="absolute -inset-x-[0.4em] top-0 -bottom-[0.37em] border-2 border-dashed border-blue"
        />
      </SelectionBox>
      <span className="pointer-events-none absolute inset-0 leave">
        <AgentCursor
          role="engineer"
          className="absolute top-[128%] -left-[10%] enter text-sm [--delay:450ms] [--from-x:-7rem] [--from-y:3rem] lg:top-1/2 lg:-left-[34%] lg:text-base"
        />
        <AgentCursor
          role="designer"
          className="absolute top-[120%] left-[68%] enter text-sm [--delay:300ms] [--drift:-3s] [--from-x:6rem] [--from-y:4rem] lg:top-[58%] lg:left-[109%] lg:text-base"
        />
      </span>
    </span>
  );
}
