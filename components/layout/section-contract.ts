import type { SectionKey } from "@/content/sections";

/**
 * The contract between the page shell and everything that navigates it (skip link,
 * header, runway). Code, not copy, so it lives beside `Section` (ruling D-025).
 */

/** The id of the one `<main>` element, rendered by `app/layout.tsx` (ruling D-031). */
export const MAIN_ID = "main";

/**
 * The id of a section's heading, e.g. "work-heading". The heading carries
 * `tabIndex={-1}`, so focus can be moved to it:
 * `document.getElementById(sectionHeadingId("work"))?.focus()`.
 */
export function sectionHeadingId(sectionKey: SectionKey): string {
  return `${sectionKey}-heading`;
}

/** The attributes a section's heading needs: `<h2 {...sectionHeadingProps("engine")}>`. */
export function sectionHeadingProps(sectionKey: SectionKey): { id: string; tabIndex: -1 } {
  return { id: sectionHeadingId(sectionKey), tabIndex: -1 };
}
