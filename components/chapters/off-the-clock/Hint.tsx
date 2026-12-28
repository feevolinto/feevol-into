import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

type HintProps = { className?: string; children: ReactNode };

/** A handwritten nudge. The control it points at says what it does, so this is decoration. */
export function Hint({ className, children }: HintProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none rotate-2 font-hand text-[34px] leading-none whitespace-nowrap text-blue",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Curves up and to the right. Flip it with -scale-x-100. */
export function HintArrow({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 56 54"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={cn("pointer-events-none text-blue", className)}
    >
      <path d="M5 46C6 25 21 12 47 11M36 3l12 8-9 11" />
    </svg>
  );
}
