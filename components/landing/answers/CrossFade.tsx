import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

type CrossFadeProps = {
  /** The id of the item to show. */
  active: string | undefined;
  items: { id: string; content: ReactNode }[];
};

/** Items share one place, sized for the tallest. Only the active one can be seen or read out. */
export function CrossFade({ active, items }: CrossFadeProps) {
  return (
    <div className="grid">
      {items.map(({ id, content }) => (
        <div
          key={id}
          className={cn(
            "transition-[opacity,visibility] [grid-area:1/1]",
            id !== active && "invisible opacity-0",
          )}
        >
          {content}
        </div>
      ))}
    </div>
  );
}
