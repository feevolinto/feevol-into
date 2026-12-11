import { Badge } from "@/components/ui/Badge";
import { site } from "@/content/site";
import type { Project } from "@/lib/content";
import { isProjectStatus } from "@/lib/content/schemas";
import { copy, copyList, todoKind } from "@/lib/content/todo";

/**
 * The flight data strip at the top of a case study, in mono: ROLE · DURATION · STACK ·
 * STATUS. A value that is still unconfirmed is left out in production, with its label;
 * where gaps show, its note renders and the item is marked `data-todo`. The status is a
 * badge only when it is one of the three real statuses. Two columns from 360px wide
 * (Role and Duration, Stack and Status), four from 1024px.
 */
export function FlightDataStrip({ project }: { project: Project }) {
  const labels = site.caseStudy.dataStrip;
  const stack = copyList(project.stack);
  const statusNote = copy(project.status);

  const items = [
    { key: "role", label: labels.role, raw: project.role, value: copy(project.role) },
    {
      key: "duration",
      label: labels.duration,
      raw: project.duration,
      value: copy(project.duration),
    },
    {
      key: "stack",
      label: labels.stack,
      raw: project.stack.find((item) => todoKind(item) !== undefined),
      value: stack.length > 0 ? stack.join(" · ") : null,
    },
    {
      key: "status",
      label: labels.status,
      raw: project.status,
      value: isProjectStatus(project.status) ? <Badge status={project.status} /> : statusNote,
    },
  ].filter((item) => item.value !== null);

  if (items.length === 0) return null;

  return (
    <dl
      aria-label={site.caseStudy.dataStripLabel}
      className="grid grid-cols-1 gap-x-6 gap-y-5 border-y border-border py-6 min-[22.5rem]:grid-cols-2 sm:gap-x-8 lg:grid-cols-4"
    >
      {items.map((item) => (
        <div key={item.key} data-todo={todoKind(item.raw)} className="min-w-0">
          <dt className="label-mono text-ink-muted">{item.label}</dt>
          <dd className="mt-1 font-mono text-mono break-words text-ink">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
