import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

/** A handwritten hint with an arrow pointing up at what it is about. Sized by the font. */
export function HandNote({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <p className={cn("flex font-hand leading-none whitespace-nowrap text-blue", className)}>
      <svg
        viewBox="0 0 56 54"
        className="w-[1.65em] shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M36 49C18 43 12 28 20 7M9 17 20 6l9 12" />
      </svg>
      <span className="mt-[0.76em] -ml-[0.38em] rotate-2">{children}</span>
    </p>
  );
}
