/**
 * The content layer. Server only: it reads files, so import it from Server Components,
 * route files and tests, never from a `"use client"` file.
 *
 * Client Components that need the unconfirmed-copy helpers import them from
 * `@/lib/content/todo`, and section constants from `@/lib/content/sections`; both are
 * safe in the browser.
 *
 * Site copy is not loaded through here: `import { site } from "@/content/site"`.
 */
export {
  ContentError,
  createProjectLoader,
  getAdjacentProjects,
  getAllProjects,
  getFlightLogProjects,
  getMoreProjects,
  getNextProject,
  getPreviousProject,
  getProjectBySlug,
  getProjectSection,
  getProjectSlugs,
  parseMoreProjects,
  parseProject,
  type Project,
  type ProjectLoader,
} from "./projects";
export { Mdx, renderMdx, type MdxComponents } from "./mdx";
export {
  PROJECT_SECTIONS,
  PROJECT_STATUSES,
  galleryItemSchema,
  isProjectStatus,
  moreProjectSchema,
  moreProjectsSchema,
  projectFrontmatterSchema,
  type GalleryItem,
  type MoreProject,
  type ProjectFrontmatter,
  type ProjectSection,
  type ProjectStatus,
} from "./schemas";
export {
  CASE_STUDY_SECTIONS,
  splitSections,
  type CaseStudySection,
  type CaseStudySectionId,
} from "./sections";
export {
  TODO_MARKER,
  copy,
  copyList,
  hasTodo,
  isDraft,
  isTodo,
  showTodos,
  stripDraftPrefix,
  todoKind,
} from "./todo";
