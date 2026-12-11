import type { Metadata } from "next";

import { site } from "@/content/site";
import type { Project } from "@/lib/content";
import { isTodo } from "@/lib/content/todo";

import { OG_CONTENT_TYPE, OG_SIZE } from "./og-size";
import { canonicalPath, caseStudyOgImagePath, caseStudyPath, getSiteUrl } from "./site-url";

/**
 * Metadata builders (FI-045). Every value comes from `content/`. A value that is still
 * `TODO(feevol)` is left out in every build, previews included: metadata is read by
 * crawlers and link previews, not by reviewers.
 *
 * The home page's Open Graph image comes from `app/opengraph-image.tsx`, which Next.js
 * adds to the tags by itself. A case study lists its image here, so the alt text can
 * name the project.
 */

type Env = Readonly<Record<string, string | undefined>>;

/** The home page's `<title>`: the name and what Feevol does. */
export const homeTitle = `${site.name} — ${site.identityLine}`;

/** Defaults for every route; set once in `app/layout.tsx`. */
export function buildRootMetadata(env: Env = process.env): Metadata {
  return {
    metadataBase: new URL(getSiteUrl(env)),
    title: { default: homeTitle, template: `%s · ${site.name}` },
    description: site.identityLine,
    applicationName: site.name,
    authors: [{ name: site.name, url: getSiteUrl(env) }],
    creator: site.name,
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: "en",
      title: homeTitle,
      description: site.identityLine,
    },
    twitter: { card: "summary_large_image" },
  };
}

/** The home page. */
export function buildHomeMetadata(env: Env = process.env): Metadata {
  return {
    title: { absolute: homeTitle },
    description: site.bio,
    alternates: { canonical: canonicalPath("/", env) },
    openGraph: {
      type: "profile",
      siteName: site.name,
      locale: "en",
      url: "/",
      title: homeTitle,
      description: site.bio,
    },
    twitter: { card: "summary_large_image", title: homeTitle, description: site.bio },
  };
}

/** A case study's description: its mission, unless Feevol has not confirmed it. */
export function caseStudyDescription(project: Pick<Project, "mission">): string | undefined {
  return isTodo(project.mission) ? undefined : project.mission;
}

/** One case study page. The root layout's title template adds the site name. */
export function buildCaseStudyMetadata(
  project: Pick<Project, "slug" | "title" | "mission">,
  env: Env = process.env,
): Metadata {
  const path = caseStudyPath(project.slug);
  const description = caseStudyDescription(project);
  const socialTitle = `${project.title} · ${site.name}`;
  // Drawn by the route handler app/work/[slug]/opengraph-image/route.tsx. Listed here so
  // the alt text can name the project (ruling D-042).
  const images = [
    {
      url: caseStudyOgImagePath(project.slug),
      ...OG_SIZE,
      type: OG_CONTENT_TYPE,
      alt: socialTitle,
    },
  ];

  return {
    title: project.title,
    description,
    alternates: { canonical: canonicalPath(path, env) },
    openGraph: {
      type: "article",
      siteName: site.name,
      locale: "en",
      url: path,
      title: socialTitle,
      description,
      authors: [site.name],
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images,
    },
  };
}
