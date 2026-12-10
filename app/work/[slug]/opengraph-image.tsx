import { site } from "@/content/site";
import { getProjectBySlug, getProjectSlugs } from "@/lib/content";
import { caseStudyDescription } from "@/lib/seo/metadata";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/lib/seo/og-image";

// One Open Graph image per case study, generated at build (FI-045, Dev C; ruling D-016).

// Only the slugs in content/projects/ exist; any other address is a 404, never a
// request-time render.
export const dynamicParams = false;

export function generateStaticParams() {
  return getProjectSlugs().map((slug) => ({ slug }));
}

type Params = { slug: string };

// No `alt` export: it cannot depend on the slug, and `generateImageMetadata` (which can)
// stops Next.js 16 from prerendering the image for a dynamic segment.
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  const section = project?.section === "about" ? site.sections.about : site.sections.work;

  return renderOgImage({
    label: section.runwayLabel,
    title: project?.title ?? site.name,
    text: project ? caseStudyDescription(project) : undefined,
  });
}
