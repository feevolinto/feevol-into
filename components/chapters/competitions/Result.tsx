import type { ReactNode } from "react";

import {
  type Competition,
  type CompetitionId,
  competitions,
} from "@/components/chapters/competitions/data";
import {
  EntriesFigure,
  MedalFigure,
  StoresFigure,
} from "@/components/chapters/competitions/figures";
import { SwapItem } from "@/components/chapters/competitions/SwapItem";
import { AgentCursor } from "@/components/ui/AgentCursor";
import { Pill } from "@/components/ui/Pill";
import { cn } from "@/lib/cn";

const figures: Record<CompetitionId, ReactNode> = {
  frizko: <EntriesFigure />,
  subay: <MedalFigure />,
  provision: <StoresFigure />,
};

type ResultProps = {
  chosen: CompetitionId;
  /** Puts the words beside the picture where there is room, instead of below it. */
  wide: boolean;
};

/** How the chosen competition ended. Type scales with the column: 1cqw is 5.35 world units. */
export function Result({ chosen, wide }: ResultProps) {
  return (
    <div>
      <div className="grid grid-cols-1">
        {competitions.map((competition) => (
          <SwapItem key={competition.id} active={competition.id === chosen}>
            <Outcome {...competition} wide={wide} />
          </SwapItem>
        ))}
      </div>
      <div className="mt-6 flex justify-end pr-[8%]">
        <AgentCursor role="solutions" className="text-lg" />
      </div>
    </div>
  );
}

function Outcome({ id, project, result, wide }: Competition & { wide: boolean }) {
  return (
    <div className={cn(wide && "md:grid md:grid-cols-2 md:items-end md:gap-x-10")}>
      <div className="@container">
        <h3 className="text-[max(1rem,3.4cqw)] leading-none tracking-normal">
          <Pill tone={project.tone}>{project.name}</Pill>
        </h3>
        <div className="mt-[5cqw] aspect-[535/267]">{figures[id]}</div>
      </div>
      <div className="@container">
        <p className="mt-[4.7cqw] -ml-[0.04em] text-[25.2cqw] leading-none font-bold tracking-tighter">
          {result.rank}
        </p>
        <p className="mt-[2cqw] text-[max(1.25rem,6.7cqw)] font-semibold tracking-tight">
          {result.detail}
        </p>
        <p className="mt-[2cqw] text-[max(1rem,4.1cqw)] leading-snug text-balance text-mute">
          {result.event}
        </p>
      </div>
    </div>
  );
}
