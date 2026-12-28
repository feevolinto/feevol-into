import type { ReactNode } from "react";

import { cn } from "@/lib/cn";
import { type Tone, toneFill } from "@/lib/tone";

/** The solid pill for buttons and links that act, such as "Leave a comment". */
export const pillButton =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-fg px-7 py-3 font-semibold text-bg transition-transform active:scale-97";

/** The round button that steps through a set, with an arrow in it. */
export const roundButton =
  "grid size-12 place-items-center rounded-full bg-fg text-xl text-bg transition-[scale] active:scale-97 motion-safe:hover:not-active:scale-105";

type PillProps = { tone?: Tone; className?: string; children: ReactNode };

/** A label chip, sized by the font. Without a tone it is neutral. */
export function Pill({ tone, className, children }: PillProps) {
  return (
    <span
      className={cn(
        "inline-block rounded-full px-[0.8em] py-[0.3em] leading-snug font-semibold",
        tone ? toneFill[tone] : "bg-raise text-fg",
        className,
      )}
    >
      {children}
    </span>
  );
}
