import type { ReactNode } from "react";

/**
 * The content container: a centred 1200px column with the page gutters, and from
 * 1024px up the 72px runway gutter on the left. The values live in the Design
 * Engineer's `page-container` utility (styles/globals.css, ruling D-026).
 */
export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={["page-container", className].filter(Boolean).join(" ")}>{children}</div>;
}
