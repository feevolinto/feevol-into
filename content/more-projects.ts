import type { MoreProject } from "@/lib/content/schemas";

/**
 * The short "More projects" list under the Flight Log. One line each, with a repo link.
 * Validated by `getMoreProjects()` in `@/lib/content`.
 *
 * The descriptions are drafts taken from docs/POSITIONING.md ("Quack is a standard MERN
 * task board"; DevMerge "fits your community story" and is a Next.js repo). They stay out
 * of production until Feevol approves them (ruling D-033).
 */
export const moreProjects: MoreProject[] = [
  {
    name: "Quack",
    description: "TODO(feevol) draft: A task board built on the MERN stack.",
    repo: "https://github.com/feevolinto/Quack",
  },
  {
    name: "DevMerge",
    description: "TODO(feevol) draft: A community project built with Next.js.",
    repo: "https://github.com/feevolinto/DevMerge",
  },
];
