import { notFound } from "next/navigation";

import { caseStudyComponents } from "@/components/case-study/mdx-components";
import { site } from "@/content/site";
import { getProjectBySlug, getProjectSlugs, renderMdx } from "@/lib/content";

// Minimal route that proves the content pipeline on a production build (FI-017): every
// project file is validated and its five sections are compiled from MDX at build time.
// FI-031 replaces this file with the real case study template. The layout owns `<main>`
// (ruling D-031), so this page renders none.

export const dynamicParams = false;

export function generateStaticParams() {
  return getProjectSlugs().map((slug) => ({ slug }));
}

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (project === null) notFound();

  // Blocks that are still `TODO(feevol)` are left out of production builds; a section
  // with nothing left renders as `null` and is skipped, heading included.
  const sections = await Promise.all(
    project.sections.map(async (section) => ({
      ...section,
      body: await renderMdx(section.source, caseStudyComponents),
    })),
  );

  return (
    <>
      <h1>{project.title}</h1>
      <p>{project.mission}</p>
      {sections.map((section) =>
        section.body === null ? null : (
          <section key={section.id} id={section.id}>
            <h2>{site.caseStudy.sectionLabels[section.id]}</h2>
            {section.body}
          </section>
        ),
      )}
    </>
  );
}
