import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

const corners = [
  "top-0 left-0 -translate-1/2",
  "top-0 right-0 translate-x-1/2 -translate-y-1/2",
  "bottom-0 left-0 -translate-x-1/2 translate-y-1/2",
  "right-0 bottom-0 translate-1/2",
];

/** A design tool's selection round its children. --selection sets its colour. The outline takes no space; pad with className. */
export function SelectionBox({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <span className={cn("relative inline-block", className)}>
      {children}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 border-2 border-[color:var(--selection,var(--color-blue))]"
      >
        {corners.map((corner) => (
          <span
            key={corner}
            className={cn(
              "absolute size-2.5 border-2 border-[color:var(--selection,var(--color-blue))] bg-white",
              corner,
            )}
          />
        ))}
      </span>
    </span>
  );
}
