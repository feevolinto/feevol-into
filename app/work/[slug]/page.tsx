import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CaseStudy } from "@/components/case-study/CaseStudy";
import { getAdjacentProjects, getProjectBySlug, getProjectSlugs } from "@/lib/content";
import { copy } from "@/lib/content/todo";

// Case study pages (FI-031). Every page is prerendered from `content/projects/*.mdx`;
// a slug with no file gives the not-found page. The template is
// `components/case-study/CaseStudy.tsx`.

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getProjectSlugs().map((slug) => ({ slug }));
}

// Each page's own title and description (ruling D-016). Canonical URL, Open Graph and
// JSON-LD belong to FI-045 and live in this route's layout.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (project === null) return {};
  return { title: project.title, description: copy(project.mission) ?? undefined };
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (project === null) notFound();

  const { previous, next } = getAdjacentProjects(slug);
  return <CaseStudy project={project} previous={previous} next={next} />;
}
