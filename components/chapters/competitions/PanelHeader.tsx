import type { ReactNode } from "react";

import { cn } from "@/lib/cn";
import { type Tone, toneFill } from "@/lib/tone";

type PanelHeaderProps = { icon: ReactNode; tone: Tone; name: string; tagline: string };

export function PanelHeader({ icon, tone, name, tagline }: PanelHeaderProps) {
  return (
    <div className="flex items-center gap-3">
      <span className={cn("grid size-12 shrink-0 place-items-center rounded-full", toneFill[tone])}>
        {icon}
      </span>
      <div className="min-w-0 leading-tight">
        <h3 className="text-[1.28em] tracking-tight">{name}</h3>
        <p className="text-[0.9em] text-mute">{tagline}</p>
      </div>
    </div>
  );
}
