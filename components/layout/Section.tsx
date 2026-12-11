import type { ReactNode } from "react";

import { site, type SectionKey } from "@/content/site";

import { Container } from "./Container";
import { sectionHeadingId, sectionHeadingProps } from "./section-contract";

// `scroll-mt-*` keeps an anchor target, and a heading that receives focus, clear of the
// sticky header (4rem tall) when it is showing.
const SECTION_CLASSES =
  "relative isolate section-y scroll-mt-16 [&_:is(h1,h2)[tabindex='-1']]:scroll-mt-24";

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
 * (anchor `id`, `data-runway-label`), applies the section padding (`section-y`, ruling
 * D-026) and wraps the children in the shared `Container`.
 *
 * The section's heading must carry `sectionHeadingProps(sectionKey)`: use
 * `<SectionHeading>` below or spread the props on your own heading.
 */
export function Section({ sectionKey, children, className, background }: SectionProps) {
  const section = site.sections[sectionKey];

  return (
    <section
      id={section.id}
      data-runway-label={section.runwayLabel}
      aria-labelledby={sectionHeadingId(sectionKey)}
      className={[SECTION_CLASSES, className].filter(Boolean).join(" ")}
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
