import { ArrowIcon } from "@/components/landing/ask/ArrowIcon";
import type { Phase } from "@/components/landing/ask/useAnswering";

const swapIn = "transition duration-200 starting:scale-75 starting:opacity-0";
const dots = Array.from({ length: 9 }, (_, index) => index);

/** The send button at work: dots while the agent thinks, a ring to stop while it writes. */
export function SendIcon({ phase }: { phase: Phase | undefined }) {
  if (phase === "thinking")
    return (
      <span key="thinking" data-icon="thinking" className={`grid grid-cols-3 gap-[3px] ${swapIn}`}>
        {dots.map((index) => (
          <span
            key={index}
            className="size-1 think-dot rounded-full bg-current"
            // The wave runs from corner to corner.
            style={{ animationDelay: `${(Math.floor(index / 3) + (index % 3)) * 110 - 900}ms` }}
          />
        ))}
      </span>
    );
  if (phase === "writing")
    return (
      <svg key="writing" data-icon="writing" viewBox="0 0 24 24" className={`size-7 ${swapIn}`}>
        <g fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round">
          <circle cx="12" cy="12" r="10" opacity="0.2" />
          <path d="M12 2a10 10 0 0 1 10 10" className="origin-center motion-safe:animate-spin" />
        </g>
        <rect x="8.5" y="8.5" width="7" height="7" rx="1.75" fill="currentColor" />
      </svg>
    );
  return <ArrowIcon key="ready" />;
}
