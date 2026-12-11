import { site } from "@/content/site";
import { getProjectBySlug, getProjectSlugs } from "@/lib/content";
import { caseStudyDescription } from "@/lib/seo/metadata";
import { renderOgImage } from "@/lib/seo/og-image";

// One Open Graph image per case study, generated at build (FI-045, Dev C; ruling D-016).
//
// This is a route handler at /work/<slug>/opengraph-image, not the `opengraph-image.tsx`
// file convention. The convention cannot give each image its own alt text for a dynamic
// segment (a static `alt` export cannot depend on the slug, and `generateImageMetadata`
// stops Next.js 16 from prerendering the image), and its tags would replace the ones the
// layout sets. So the tags, alt text included, are written by buildCaseStudyMetadata
// (ruling D-042).

// Only the slugs in content/projects/ exist; any other address is a 404, never a
// request-time render.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getProjectSlugs().map((slug) => ({ slug }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  const section = project?.section === "about" ? site.sections.about : site.sections.work;

  return renderOgImage({
    label: section.runwayLabel,
    title: project?.title ?? site.name,
    text: project ? caseStudyDescription(project) : undefined,
  });
}
