import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

/**
 * One of several versions sharing a grid cell, so the tallest sets the height and nothing jumps.
 * Hidden ones cannot be focused or read out. The new one fades in; the old one leaves at once.
 */
export function SwapItem({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <div
      data-swap-item
      className={cn(
        "col-start-1 row-start-1 min-w-0",
        active ? "transition-opacity" : "invisible opacity-0",
      )}
    >
      {children}
    </div>
  );
}

/** Without JavaScript nothing can be chosen, so every version shows, one below the other. */
export function SwapFallback() {
  return (
    <noscript>
      <style>
        {
          "[data-swap-item]{visibility:visible!important;opacity:1!important;grid-area:auto!important;margin-bottom:2rem}"
        }
      </style>
    </noscript>
  );
}
