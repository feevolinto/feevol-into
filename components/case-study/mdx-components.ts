import type { MdxComponents } from "@/lib/content";

import { SystemsMap } from "./SystemsMap";

/**
 * Every component a case study's MDX may use, by the name written in the file:
 * `<Mdx source={section.source} components={caseStudyComponents} />`.
 */
export const caseStudyComponents: MdxComponents = { SystemsMap };
