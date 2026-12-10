/**
 * Structural data for the one-page site: the six sections, in page order, and the
 * few strings the page shell itself needs.
 *
 * Read by the page (`app/page.tsx`), the section primitive (`components/layout/Section`),
 * the header (FI-040) and the scroll runway (FI-024). Source: the table under
 * "Section specs" in docs/SPEC.md. Owner: Dev C.
 */

export type SectionDef = {
  /** Stable key used in code, e.g. `<Section sectionKey="engine">`. */
  readonly key: string;
  /** Anchor id on the section's root element. Link to it as `#${id}`. */
  readonly id: string;
  /** Aviation label, shown in mono uppercase. */
  readonly runwayLabel: string;
  /** Plain label, so nobody has to decode the metaphor. */
  readonly plainLabel: string;
};

export const sections = [
  { key: "hero", id: "home", runwayLabel: "DEPARTURE", plainLabel: "Home" },
  { key: "flightLog", id: "work", runwayLabel: "FLIGHT LOG", plainLabel: "Work" },
  { key: "engine", id: "engine", runwayLabel: "ENGINE", plainLabel: "How I build" },
  { key: "blueprint", id: "blueprint", runwayLabel: "BLUEPRINT", plainLabel: "How I design" },
  { key: "about", id: "about", runwayLabel: "FLIGHT DECK", plainLabel: "About" },
  { key: "horizon", id: "horizon", runwayLabel: "HORIZON", plainLabel: "What's next" },
] as const satisfies readonly SectionDef[];

export type SectionKey = (typeof sections)[number]["key"];
export type SectionId = (typeof sections)[number]["id"];

export function getSection(key: SectionKey): SectionDef {
  const section = sections.find((candidate) => candidate.key === key);
  if (!section) throw new Error(`Unknown section key: ${key}`);
  return section;
}

/** The dual label, e.g. "FLIGHT LOG / Work". This is the value of `data-runway-label`. */
export function dualLabel(section: SectionDef): string {
  return `${section.runwayLabel} / ${section.plainLabel}`;
}

/**
 * The id of a section's heading, e.g. "work-heading". The heading carries
 * `tabIndex={-1}`, so the runway and in-page links can move focus to it:
 * `document.getElementById(sectionHeadingId("work"))?.focus()`.
 */
export function sectionHeadingId(sectionId: string): string {
  return `${sectionId}-heading`;
}

/** The id of the `<main>` element in `app/layout.tsx`; the skip link targets it. */
export const MAIN_ID = "main";

/**
 * Copy the page shell needs before `content/site.ts` exists (FI-017).
 * `name` and `description` repeat values that belong in `site.ts` (`site.name`,
 * `site.identityLine`); FI-045 switches the metadata over and removes them here.
 */
export const shell = {
  name: "Feevol Into",
  description: "Developer & Builder · Design and Systems Thinker",
  skipLink: "Skip to content",
  notFound: {
    title: "Page not found",
    body: "This page does not exist, or it has moved.",
    homeLink: "Back to home",
  },
} as const;
