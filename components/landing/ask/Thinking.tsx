import type { Phase } from "@/components/landing/ask/useAnswering";
import { cn } from "@/lib/cn";

const steps: Record<Phase, string> = { thinking: "Thinking…", writing: "Writing the answer…" };

/** What the agent is doing, in the gap above its answer. */
export function Thinking({ phase }: { phase: Phase }) {
  return (
    <p
      aria-hidden
      className="pointer-events-none absolute inset-x-0 -top-8 flex enter items-center justify-center gap-2.5 text-[0.9375rem] font-semibold [--from-y:0.5rem] sm:-top-10"
    >
      <span className="flex gap-1">
        {["bg-tomato", "bg-lime", "bg-sky"].map((color, index) => (
          <span
            key={color}
            className={cn("size-1.5 think-dot rounded-full", color)}
            style={{ animationDelay: `${index * 140}ms` }}
          />
        ))}
      </span>
      <span className="think-text">{steps[phase]}</span>
    </p>
  );
}
