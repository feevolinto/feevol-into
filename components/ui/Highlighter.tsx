import type { CSSProperties, ReactNode } from "react";

import { cn } from "@/lib/cn";
import { type Tone, toneVar } from "@/lib/tone";

type HighlighterProps = { tone: Tone; className?: string; children: ReactNode };

/** Handwritten words on a tilted highlighter band. Stays on one line; size it by the font. */
export function Highlighter({ tone, className, children }: HighlighterProps) {
  return (
    <span
      className={cn("highlighter font-hand", className)}
      style={{ "--tone": toneVar(tone) } as CSSProperties}
    >
      {children}
    </span>
  );
}
