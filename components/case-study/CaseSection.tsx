import type { ReactNode } from "react";

import { SectionHeader } from "@/components/ui/SectionHeader";
import { site } from "@/content/site";
import { CASE_STUDY_SECTIONS, type CaseStudySectionId } from "@/lib/content/sections";

import { caseStudyHeadingId, caseStudyRunwayLabel } from "./section-contract";

/**
 * How Markdown inside a section looks. MDX renders plain elements, so they are styled
 * from here. Text keeps to a reading column; a figure (the systems map) uses the full
 * width, because the diagram needs it. A block that is still unconfirmed (`data-todo`, previews only) gets an
 * accent bar so the gap is easy to spot. List styles reach only the section's own lists,
 * not lists inside a component such as the systems map.
 */
const PROSE =
  "[&>:not(figure)]:max-w-prose [&>*+*]:mt-4 [&>h3]:mt-8 [&>ol]:list-decimal [&>ol]:pl-6 " +
  "[&>ol>li+li]:mt-2 [&>ul]:list-disc [&>ul]:pl-6 [&>ul>li+li]:mt-2 " +
  "[&_:not(figure)>a]:font-medium [&_strong]:font-semibold " +
  "[&_code]:rounded-control [&_code]:bg-surface-muted [&_code]:px-1.5 [&_code]:py-0.5 " +
  "[&_[data-todo]:not(figure)]:border-l-4 [&_[data-todo]:not(figure)]:border-accent " +
  "[&_[data-todo]:not(figure)]:pl-3 [&>ul>li[data-todo]]:list-none";

/**
 * One of the five body sections of a case study: the section root with the runway
 * contract, a SectionHeader, and the rendered MDX. See `section-contract.ts`.
 */
export function CaseSection({ id, children }: { id: CaseStudySectionId; children: ReactNode }) {
  const number = CASE_STUDY_SECTIONS.findIndex((section) => section.id === id) + 1;

  return (
    <section
      id={id}
      data-runway-label={caseStudyRunwayLabel(id)}
      aria-labelledby={caseStudyHeadingId(id)}
      className="scroll-mt-8 border-t border-border py-12 lg:py-16"
    >
      <SectionHeader
        eyebrow={String(number).padStart(2, "0")}
        label={site.caseStudy.sectionPlain[id]}
        title={site.caseStudy.sectionLabels[id]}
        id={caseStudyHeadingId(id)}
        tabIndex={-1}
      />
      {/* A systems map is wider than the reading column, so figures break out of it. */}
      <div className={`mt-6 ${PROSE}`}>{children}</div>
    </section>
  );
}
