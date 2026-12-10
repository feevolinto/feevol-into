import { notFound } from "next/navigation";

import { site } from "@/content/site";
import { Mdx, getProjectBySlug, getProjectSlugs } from "@/lib/content";
import { copy } from "@/lib/content/todo";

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

  return (
    <>
      <h1>{project.title}</h1>
      <p>{project.mission}</p>
      {project.sections.map((section) => {
        // Unconfirmed sections are left out of production builds and shown in previews.
        const source = copy(section.source);
        if (source === null) return null;
        return (
          <section key={section.id} id={section.id}>
            <h2>{site.caseStudy.sectionLabels[section.id]}</h2>
            <Mdx source={source} />
          </section>
        );
      })}
    </>
  );
}
