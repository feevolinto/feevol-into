import type { MoreProject } from "@/lib/content/schemas";

/**
 * The short "More projects" list under the Flight Log. One line each, with a repo link.
 * Validated by `getMoreProjects()` in `@/lib/content`.
 */
export const moreProjects: MoreProject[] = [
  {
    name: "Quack",
    description: "TODO(feevol): one-line description of Quack",
    repo: "https://github.com/feevolinto/Quack",
  },
  {
    name: "DevMerge",
    description: "TODO(feevol): one-line description of DevMerge",
    repo: "https://github.com/feevolinto/DevMerge",
  },
];
