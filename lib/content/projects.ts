import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { parse as parseYaml } from "yaml";

import { moreProjects } from "@/content/more-projects";

import {
  formatIssues,
  moreProjectsSchema,
  projectFrontmatterSchema,
  type MoreProject,
  type ProjectFrontmatter,
} from "./schemas";
import { splitSections, type CaseStudySection, type CaseStudySectionId } from "./sections";

/** A case study: its validated frontmatter plus the five body sections, in order. */
export type Project = ProjectFrontmatter & {
  sections: CaseStudySection[];
};

/** Thrown for any invalid content file. The message names the file and every problem. */
export class ContentError extends Error {
  constructor(file: string, details: string) {
    super(`Invalid content in ${file}:\n${details}`);
    this.name = "ContentError";
  }
}

export const PROJECTS_DIR = path.join(process.cwd(), "content", "projects");

const FRONTMATTER = /^﻿?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/;

/**
 * Parses and validates one case study file. `file` is only used in error messages and to
 * check that the file name matches the `slug`.
 */
export function parseProject(raw: string, file: string): Project {
  const match = FRONTMATTER.exec(raw);
  if (match?.[1] === undefined) {
    throw new ContentError(
      file,
      "  - the file must start with YAML frontmatter between two --- lines",
    );
  }

  let data: unknown;
  try {
    data = parseYaml(match[1]);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new ContentError(file, `  - the frontmatter is not valid YAML: ${reason}`);
  }

  const result = projectFrontmatterSchema.safeParse(data ?? {});
  if (!result.success) throw new ContentError(file, formatIssues(result.error));
  const frontmatter = result.data;

  const expectedName = `${frontmatter.slug}.mdx`;
  if (path.basename(file) !== expectedName) {
    throw new ContentError(
      file,
      `  - slug: "${frontmatter.slug}" does not match the file name; rename the file to ${expectedName} or fix the slug`,
    );
  }

  let sections: CaseStudySection[];
  try {
    sections = splitSections(raw.slice(match[0].length));
  } catch (error) {
    throw new ContentError(file, error instanceof Error ? error.message : String(error));
  }

  return { ...frontmatter, sections };
}

/**
 * Reading order: Flight Log projects by `order`, then the case studies shown under About.
 */
function compareProjects(a: Project, b: Project): number {
  if (a.section !== b.section) return a.section === "flight-log" ? -1 : 1;
  return a.order - b.order || a.slug.localeCompare(b.slug);
}

/** Reads and validates every `*.mdx` file in `dir`. Throws `ContentError` on any problem. */
export function loadProjects(dir: string): Project[] {
  let files: string[];
  try {
    files = readdirSync(dir)
      .filter((name) => name.endsWith(".mdx"))
      .sort();
  } catch {
    throw new ContentError(dir, "  - the projects folder cannot be read");
  }

  const projects = files.map((name) => {
    const file = path.join(dir, name);
    return parseProject(readFileSync(file, "utf8"), path.relative(process.cwd(), file));
  });

  const flightLog = projects.filter((project) => project.section === "flight-log");
  for (const project of flightLog) {
    const clash = flightLog.find(
      (other) => other !== project && other.order === project.order && other.slug < project.slug,
    );
    if (clash !== undefined) {
      throw new ContentError(
        `content/projects/${project.slug}.mdx`,
        `  - order: ${project.order} is already used by ${clash.slug}.mdx; every Flight Log project needs its own order`,
      );
    }
  }

  return projects.sort(compareProjects);
}

export type ProjectLoader = {
  /** Every case study, in reading order: Flight Log by `order`, then About. */
  getAllProjects(): Project[];
  /** The Flight Log cards: `section: flight-log`, sorted by `order` (1, 2, 3 …). */
  getFlightLogProjects(): Project[];
  /** One case study, or `null` when no file has that slug. */
  getProjectBySlug(slug: string): Project | null;
  /** Every slug, for `generateStaticParams`. */
  getProjectSlugs(): string[];
  /**
   * The links at the bottom of a case study page (ruling D-018). Previous and next run
   * through the Flight Log projects by `order` and wrap around, so the first project's
   * previous is the last one. Both are `null` for a case study outside the Flight Log
   * (the community one, which links back to About), for an unknown slug, and when the
   * Flight Log has a single project.
   */
  getAdjacentProjects(slug: string): { previous: Project | null; next: Project | null };
  getPreviousProject(slug: string): Project | null;
  getNextProject(slug: string): Project | null;
  /** One body section of a case study, or `null` when the slug is unknown. */
  getProjectSection(slug: string, id: CaseStudySectionId): CaseStudySection | null;
};

/**
 * Builds the loader functions over a folder of `.mdx` files. The site uses the default
 * loader exported below; tests pass their own folder.
 *
 * Files are read once per production build. In development they are read on every call,
 * so edits show up on reload.
 */
export function createProjectLoader(dir: string): ProjectLoader {
  let cached: Project[] | null = null;

  function getAllProjects(): Project[] {
    if (cached !== null) return cached;
    const projects = loadProjects(dir);
    if (process.env.NODE_ENV === "production") cached = projects;
    return projects;
  }

  function getAdjacentProjects(slug: string) {
    const flightLog = getAllProjects().filter((project) => project.section === "flight-log");
    const index = flightLog.findIndex((project) => project.slug === slug);
    if (index === -1 || flightLog.length < 2) return { previous: null, next: null };
    return {
      previous: flightLog.at(index - 1) ?? null,
      next: flightLog[(index + 1) % flightLog.length] ?? null,
    };
  }

  function getProjectBySlug(slug: string): Project | null {
    return getAllProjects().find((project) => project.slug === slug) ?? null;
  }

  return {
    getAllProjects,
    getFlightLogProjects: () =>
      getAllProjects().filter((project) => project.section === "flight-log"),
    getProjectBySlug,
    getProjectSlugs: () => getAllProjects().map((project) => project.slug),
    getAdjacentProjects,
    getPreviousProject: (slug) => getAdjacentProjects(slug).previous,
    getNextProject: (slug) => getAdjacentProjects(slug).next,
    getProjectSection: (slug, id) =>
      getProjectBySlug(slug)?.sections.find((section) => section.id === id) ?? null,
  };
}

const loader = createProjectLoader(PROJECTS_DIR);

export const getAllProjects = loader.getAllProjects;
export const getFlightLogProjects = loader.getFlightLogProjects;
export const getProjectBySlug = loader.getProjectBySlug;
export const getProjectSlugs = loader.getProjectSlugs;
export const getAdjacentProjects = loader.getAdjacentProjects;
export const getPreviousProject = loader.getPreviousProject;
export const getNextProject = loader.getNextProject;
export const getProjectSection = loader.getProjectSection;

/** Validates a "More projects" list. `file` is only used in the error message. */
export function parseMoreProjects(data: unknown, file = "content/more-projects.ts"): MoreProject[] {
  const result = moreProjectsSchema.safeParse(data);
  if (!result.success) throw new ContentError(file, formatIssues(result.error));
  return result.data;
}

/** The validated "More projects" list from `content/more-projects.ts`. */
export function getMoreProjects(): MoreProject[] {
  return parseMoreProjects(moreProjects);
}
