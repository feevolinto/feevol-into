import type { ReactNode } from "react";

/**
 * The content container from the spec ("Type, space and motion"): content is at most
 * 1200px wide, and from 1024px up a 72px gutter on the left stays free for the runway.
 *
 * Literal values until FI-010 lands. Replace with the Design Engineer's tokens:
 * - `max-w-[1200px]` -> the content max-width token
 * - `lg:pl-[72px]`   -> the runway gutter token
 * - `px-6` (24px)    -> the page edge padding token (the spec gives no value for it)
 */
export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className="px-6 lg:pl-[72px]">
      <div className={["mx-auto w-full max-w-[1200px]", className].filter(Boolean).join(" ")}>
        {children}
      </div>
    </div>
  );
}
