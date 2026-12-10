import type { ReactNode } from "react";

import { dualLabel, getSection, sectionHeadingId, type SectionKey } from "@/content/sections";

import { Container } from "./Container";

type SectionProps = {
  /** Which of the six sections this is; sets `id`, `data-runway-label` and `aria-labelledby`. */
  sectionKey: SectionKey;
  children: ReactNode;
  /** Extra classes for the `<section>` root (for example a min-height). */
  className?: string;
  /**
   * Optional full-bleed layer behind the content (an illustration or grid). It fills the
   * whole section, ignores the container and gutter, and is hidden from assistive tech.
   */
  background?: ReactNode;
};

/**
 * The root of every one-page section. It sets the contract the runway and header rely on
 * (anchor `id`, `data-runway-label`), the spec's vertical padding (80px, 128px from 1024px
 * up) and wraps the children in the shared `Container`.
 *
 * The section's heading must have `id={sectionHeadingId(id)}` and `tabIndex={-1}`:
 * use `<SectionHeading>` or `sectionHeadingProps()` below.
 *
 * Literal values until FI-010 lands: `py-20` / `lg:py-32` -> the section padding tokens.
 */
export function Section({ sectionKey, children, className, background }: SectionProps) {
  const section = getSection(sectionKey);

  return (
    <section
      id={section.id}
      data-runway-label={dualLabel(section)}
      aria-labelledby={sectionHeadingId(section.id)}
      className={["relative isolate py-20 lg:py-32", className].filter(Boolean).join(" ")}
    >
      {background ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          {background}
        </div>
      ) : null}
      <Container>{children}</Container>
    </section>
  );
}

/**
 * The attributes a section's heading needs so focus can be moved to it. Spread them on
 * any heading element or pass them to a heading component:
 * `<h2 {...sectionHeadingProps("engine")}>`.
 */
export function sectionHeadingProps(sectionKey: SectionKey): { id: string; tabIndex: -1 } {
  return { id: sectionHeadingId(getSection(sectionKey).id), tabIndex: -1 };
}

type SectionHeadingProps = {
  sectionKey: SectionKey;
  /** `h1` only for the hero; every other section uses `h2`. */
  as?: "h1" | "h2";
  children: ReactNode;
  className?: string;
};

/** A plain heading that can receive programmatic focus. Used by the section stubs. */
export function SectionHeading({
  sectionKey,
  as: Tag = "h2",
  children,
  className,
}: SectionHeadingProps) {
  return (
    <Tag {...sectionHeadingProps(sectionKey)} className={className}>
      {children}
    </Tag>
  );
}
