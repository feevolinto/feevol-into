import { site } from "@/content/site";
import type { CaseStudySectionId } from "@/lib/content/sections";

/**
 * The contract between a case study page and whatever navigates it (the runway's case
 * study mode, in-page links). It mirrors the home page contract in
 * `components/layout/section-contract.ts` (ruling D-018), so the runway needs no special
 * case: every section root has an `id` and a `data-runway-label`, and its heading has a
 * predictable id and `tabIndex={-1}`.
 *
 * | Section     | `id`          | `data-runway-label`     | Heading id            |
 * | ----------- | ------------- | ----------------------- | --------------------- |
 * | Mission     | `mission`     | `MISSION / The problem` | `mission-heading`     |
 * | Blueprint   | `blueprint`   | `BLUEPRINT / Design`    | `blueprint-heading`   |
 * | Systems map | `systems-map` | `SYSTEMS MAP / Systems` | `systems-map-heading` |
 * | Engine      | `engine`      | `ENGINE / Build`        | `engine-heading`      |
 * | Landing     | `landing`     | `LANDING / Outcome`     | `landing-heading`     |
 *
 * A section whose content is all unconfirmed is not rendered in production, so a page may
 * have fewer than five. Read the sections from the page (`section[data-runway-label]`),
 * do not assume all five exist.
 */

/** The id of the page's `<h1>`. It carries `tabIndex={-1}` so focus can be moved to it. */
export const CASE_STUDY_TITLE_ID = "case-study-title";

/** The id of a case study section's heading, e.g. "systems-map-heading". */
export function caseStudyHeadingId(id: CaseStudySectionId): string {
  return `${id}-heading`;
}

/** The value of `data-runway-label` for a case study section, e.g. "BLUEPRINT / Design". */
export function caseStudyRunwayLabel(id: CaseStudySectionId): string {
  const { sectionLabels, sectionPlain } = site.caseStudy;
  return `${sectionLabels[id].toUpperCase()} / ${sectionPlain[id]}`;
}
