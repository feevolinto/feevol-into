/**
 * Interim structural data for the page shell (FI-018). Owner: Dev C.
 *
 * Ruling D-025 makes `site.sections` in `content/site.ts` the only source for section
 * ids and labels. This file mirrors that shape (same keys, same field names) so the
 * switch is an import change, and it is deleted once `content/site.ts` is on main.
 */

/** The six sections of the one-page site. Each key is also that section's anchor id. */
export type SectionKey = "home" | "work" | "engine" | "blueprint" | "about" | "horizon";

export type SiteSection = {
  /** Anchor id on the section's root element; always equal to the key. */
  readonly id: SectionKey;
  /** Aviation label, shown in mono uppercase. */
  readonly aviation: string;
  /** Plain label, so nobody has to decode the metaphor. */
  readonly plain: string;
  /** Both labels, e.g. "FLIGHT LOG / Work". The value of `data-runway-label`. */
  readonly runwayLabel: string;
};

/** In page order: `Object.values(sections)` gives the six sections top to bottom. */
export const sections: Readonly<Record<SectionKey, SiteSection>> = {
  home: { id: "home", aviation: "DEPARTURE", plain: "Home", runwayLabel: "DEPARTURE / Home" },
  work: { id: "work", aviation: "FLIGHT LOG", plain: "Work", runwayLabel: "FLIGHT LOG / Work" },
  engine: {
    id: "engine",
    aviation: "ENGINE",
    plain: "How I build",
    runwayLabel: "ENGINE / How I build",
  },
  blueprint: {
    id: "blueprint",
    aviation: "BLUEPRINT",
    plain: "How I design",
    runwayLabel: "BLUEPRINT / How I design",
  },
  about: {
    id: "about",
    aviation: "FLIGHT DECK",
    plain: "About",
    runwayLabel: "FLIGHT DECK / About",
  },
  horizon: {
    id: "horizon",
    aviation: "HORIZON",
    plain: "What's next",
    runwayLabel: "HORIZON / What's next",
  },
};

/** Shell copy that moves to `site.name`, `site.identityLine`, `site.a11y` and `site.notFound`. */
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
