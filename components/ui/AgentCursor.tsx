import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";
import { type AgentRole, agentRoles, toneFill, toneVar } from "@/lib/tone";

type AgentCursorProps = Omit<ComponentProps<"span">, "role" | "children"> & {
  role: AgentRole;
  /** Defaults to the role's name. */
  label?: string;
  /** Does not drift: its tip is holding something. */
  still?: boolean;
};

/**
 * A named cursor, always a little on the move. Sized by the font, positioned by the caller; the arrow's tip is the top left.
 * Only Feevol stays: the other agents build something and leave.
 */
export function AgentCursor({ role, label, still, className, ...rest }: AgentCursorProps) {
  const { name, tone } = agentRoles[role];
  return (
    <span
      aria-hidden
      className={cn("pointer-events-none inline-flex flex-col items-start", className)}
      {...rest}
    >
      <span className={cn("inline-flex flex-col items-start", !still && "drift")}>
        <svg viewBox="0 0 24 24" className="size-[1.5em]" aria-hidden>
          <path
            d="M2 2 22 9.5 13.5 13 9.5 22Z"
            fill={toneVar(tone)}
            stroke="white"
            strokeWidth={2}
            strokeLinejoin="round"
          />
        </svg>
        <span
          data-name
          className={cn(
            "ml-[1.15em] rounded-[0.7em] rounded-tl-[0.2em] px-[0.75em] py-[0.3em] leading-snug font-semibold tracking-normal whitespace-nowrap",
            toneFill[tone],
          )}
        >
          {label ?? name}
        </span>
      </span>
    </span>
  );
}
