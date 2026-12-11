import type { Metadata } from "next";
import type { ReactNode } from "react";

import { JsonLd } from "@/components/layout/JsonLd";
import { getProjectBySlug } from "@/lib/content";
import { buildCaseStudyJsonLd } from "@/lib/seo/json-ld";
import { buildCaseStudyMetadata } from "@/lib/seo/metadata";

// SEO for case study pages (FI-045, Dev C; ruling D-016): title, description, canonical
// URL, Open Graph tags and JSON-LD. It lives in this layout so the page template
// (FI-031, Dev B) stays free of it. The Open Graph image is `opengraph-image.tsx`.

type Props = { params: Promise<{ slug: string }>; children: ReactNode };

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  return project === null ? {} : buildCaseStudyMetadata(project);
}

export default async function CaseStudyLayout({ params, children }: Props) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  return (
    <>
      {project === null ? null : <JsonLd data={buildCaseStudyJsonLd(project)} />}
      {children}
    </>
  );
}
