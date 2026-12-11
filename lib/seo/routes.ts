import { getProjectSlugs } from "@/lib/content";

import { caseStudyPath } from "./site-url";

/** Every page of the site, as paths: the home page, then each case study. */
export function getSitePaths(slugs: readonly string[] = getProjectSlugs()): string[] {
  return ["/", ...slugs.map(caseStudyPath)];
}
