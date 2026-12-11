import { site } from "@/content/site";

/**
 * The address the site is served from. `site.url` in content/site.ts is the one setting;
 * this module is the one place that reads it.
 *
 * A Vercel preview deploy is not the production site, so it must not claim production's
 * canonical URLs. On a preview build `canonicalPath()` returns `undefined`, so no
 * `<link rel="canonical">` is emitted.
 *
 * `og:url`, `og:image` and the sitemap still point at `site.url` on previews: the
 * preview is built in GitHub Actions, where its own address (`VERCEL_URL`) is not known
 * yet. `getSiteUrl()` uses that address only if a build does define it. This is
 * accepted (ruling D-041): Vercel serves previews with `X-Robots-Tag: noindex`, so the
 * pages carry no `noindex` of their own.
 */

type Env = Readonly<Record<string, string | undefined>>;

/** True for a Vercel preview build (`preview.yml` sets `VERCEL_ENV=preview`). */
export function isPreviewBuild(env: Env = process.env): boolean {
  return env.VERCEL_ENV === "preview" || env.NEXT_PUBLIC_VERCEL_ENV === "preview";
}

/** The site's origin, without a trailing slash: "https://fvlnt.tech". */
export function getSiteUrl(env: Env = process.env): string {
  if (isPreviewBuild(env)) {
    const host = env.VERCEL_BRANCH_URL ?? env.VERCEL_URL;
    if (host) return `https://${host}`;
  }
  return site.url;
}

/** An absolute URL for a path that starts with "/". */
export function absoluteUrl(path: string, env: Env = process.env): string {
  const base = getSiteUrl(env);
  return path === "/" ? base : `${base}${path}`;
}

/** The value for `alternates.canonical`, or `undefined` on a preview build. */
export function canonicalPath(path: string, env: Env = process.env): string | undefined {
  return isPreviewBuild(env) ? undefined : path;
}

/** The path of a case study page. */
export function caseStudyPath(slug: string): string {
  return `/work/${slug}`;
}

/** The path of a case study's Open Graph image (app/work/[slug]/opengraph-image/route.tsx). */
export function caseStudyOgImagePath(slug: string): string {
  return `${caseStudyPath(slug)}/opengraph-image`;
}
