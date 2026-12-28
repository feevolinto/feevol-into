import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

type PlayHintProps = {
  /** Degrees. */
  rotation: number;
  className?: string;
  children: ReactNode;
};

/** A handwritten nudge, with an arrow pointing up at the thing to play with. */
export function PlayHint({ rotation, className, children }: PlayHintProps) {
  return (
    <div className={cn("flex items-end gap-6 text-blue sm:gap-8", className)}>
      <svg
        aria-hidden
        viewBox="0 0 28 60"
        fill="none"
        stroke="currentColor"
        strokeWidth={3.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-14 shrink-0"
      >
        <path d="M22 56C2 46 0 24 13 5M3 11 15 3l7 13" />
      </svg>
      <span
        className="font-hand text-[2.25rem] leading-none whitespace-nowrap sm:text-[2.75rem]"
        style={{ rotate: `${rotation}deg` }}
      >
        {children}
      </span>
    </div>
  );
}
