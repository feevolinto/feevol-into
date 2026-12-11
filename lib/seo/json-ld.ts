import { site } from "@/content/site";
import type { Project } from "@/lib/content";
import { isTodo } from "@/lib/content/todo";

import { absoluteUrl, caseStudyPath, getSiteUrl } from "./site-url";

/**
 * JSON-LD builders (FI-045). Every value comes from `content/`. A value that is still
 * `TODO(feevol)` is never emitted, in any build (rulings D-008 and D-030).
 */

type Env = Readonly<Record<string, string | undefined>>;

export type JsonLdValue = string | readonly JsonLdValue[] | { readonly [key: string]: JsonLdValue };
export type JsonLdObject = { readonly [key: string]: JsonLdValue };

/** Keeps only confirmed, non-empty strings. */
function confirmed(values: readonly (string | null | undefined)[]): string[] {
  return values.filter(
    (value): value is string => typeof value === "string" && value !== "" && !isTodo(value),
  );
}

/** Drops keys whose value is `undefined` or an empty list. */
function compact(entries: Record<string, JsonLdValue | undefined>): JsonLdObject {
  return Object.fromEntries(
    Object.entries(entries).filter(
      (entry): entry is [string, JsonLdValue] =>
        entry[1] !== undefined && !(Array.isArray(entry[1]) && entry[1].length === 0),
    ),
  );
}

/** A short reference to Feevol, used as the author of a case study. */
function personReference(env: Env): JsonLdObject {
  return { "@type": "Person", name: site.name, url: getSiteUrl(env) };
}

/** `Person` for the home page: name, roles, profile links and the community group. */
export function buildPersonJsonLd(env: Env = process.env): JsonLdObject {
  return compact({
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.name,
    url: getSiteUrl(env),
    description: isTodo(site.bio) ? undefined : site.bio,
    jobTitle: confirmed(site.roles),
    sameAs: confirmed([site.links.github, site.links.linkedin]),
    memberOf: isTodo(site.community.group)
      ? undefined
      : compact({
          "@type": "Organization",
          name: site.community.group,
        }),
  });
}

type CaseStudyFields = Pick<Project, "slug" | "title" | "mission" | "stack" | "repo" | "demo">;

/** `CreativeWork` for one case study page. */
export function buildCaseStudyJsonLd(
  project: CaseStudyFields,
  env: Env = process.env,
): JsonLdObject {
  const url = absoluteUrl(caseStudyPath(project.slug), env);

  return compact({
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    headline: project.title,
    url,
    mainEntityOfPage: url,
    description: isTodo(project.mission) ? undefined : project.mission,
    keywords: confirmed(project.stack),
    sameAs: confirmed([project.repo, project.demo]),
    inLanguage: "en",
    author: personReference(env),
    creator: personReference(env),
  });
}

/**
 * The text of a JSON-LD `<script>`. `<` is escaped so no value can close the script tag
 * (the approach from the Next.js JSON-LD guide).
 */
export function serializeJsonLd(data: JsonLdObject): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
