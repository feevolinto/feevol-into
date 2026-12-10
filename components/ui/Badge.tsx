import type { ReactNode } from "react";

/**
 * Badge (FI-014): a pill for stack chips and project status.
 *
 *   <Badge>React</Badge>                  stack chip
 *   <Badge status={project.status} />     status; the text is the status itself
 *   <Badge status="Live">{label}</Badge>  status style with other text
 *
 * Status is told apart by fill, not by hue alone, and always carries its text:
 * Live is a brand fill, In flight the amber fill, Archived an outline.
 */

export const PROJECT_STATUSES = ["Live", "In flight", "Archived"] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export interface BadgeProps {
  status?: ProjectStatus;
  className?: string;
  children?: ReactNode;
}

const BASE = "label-mono inline-flex items-center rounded-pill border px-3 py-1 whitespace-nowrap";

const CHIP = "border-transparent bg-surface-muted text-ink";

const STATUS: Record<ProjectStatus, string> = {
  Live: "border-transparent bg-brand text-on-brand",
  "In flight": "border-transparent bg-accent text-on-accent",
  Archived: "border-ink-muted bg-transparent text-ink-muted",
};

export function Badge({ status, className, children }: BadgeProps) {
  return (
    <span
      className={[BASE, status ? STATUS[status] : CHIP, className].filter(Boolean).join(" ")}
      data-status={status}
    >
      {children ?? status}
    </span>
  );
}
