import { z } from "zod";

import { isPhotoId, type PhotoId } from "@/lib/photos";

import { TODO_MARKER } from "./todo";

/**
 * A photo id from the spec's "Photo placeholders" table (`lib/photos.ts`): IMG-01 … IMG-29.
 * An id that is not in the table fails the build, because no PhotoSlot could show it.
 */
export const imageIdSchema = z.string().refine((value): value is PhotoId => isPhotoId(value), {
  error: 'must be a photo id from the spec\'s photo table, such as "IMG-02"',
});

export const PROJECT_STATUSES = ["Live", "In flight", "Archived"] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

/** True for one of the three statuses; false for a `TODO(feevol)` note or anything else. */
export function isProjectStatus(value: unknown): value is ProjectStatus {
  return (PROJECT_STATUSES as readonly unknown[]).includes(value);
}

/**
 * A status, or a `TODO(feevol): …` note while Feevol has not said which one applies.
 * Show the badge only when `isProjectStatus(project.status)`.
 */
export const projectStatusSchema = z
  .string({ error: `must be one of: ${PROJECT_STATUSES.join(" | ")}` })
  .refine((value) => isProjectStatus(value) || value.startsWith(TODO_MARKER), {
    error: `must be one of: ${PROJECT_STATUSES.join(" | ")} (or a ${TODO_MARKER} note)`,
  });

export const PROJECT_SECTIONS = ["flight-log", "about"] as const;
export const projectSectionSchema = z.enum(PROJECT_SECTIONS, {
  error: `must be one of: ${PROJECT_SECTIONS.join(" | ")}`,
});

const text = z.string().trim().min(1, "must not be empty");

const httpsUrl = z
  .string()
  .regex(/^https:\/\/[^\s/]+\.[^\s]+$/, "must be an https:// URL, or null when there is none");

/**
 * A link that may not exist: an `https://` URL, `null` when there is none (the page then
 * shows no button), or a `TODO(feevol): …` note while Feevol has not said which it is.
 */
const optionalLink = z.union([
  httpsUrl,
  z.string().startsWith(TODO_MARKER, `must be an https:// URL, null, or a ${TODO_MARKER} note`),
  z.null(),
]);

/**
 * One gallery image (ruling D-027): a photo id, or `{ id, caption }`. Both forms load as
 * `{ id, caption }`, with `caption: null` when there is none. A caption may be a
 * `TODO(feevol)` note; render it through `copy()`.
 */
export const galleryItemSchema = z.union([
  imageIdSchema.transform((id) => ({ id, caption: null as string | null })),
  z.strictObject({ id: imageIdSchema, caption: text }),
]);

export type GalleryItem = z.infer<typeof galleryItemSchema>;

/**
 * Frontmatter of `content/projects/<slug>.mdx`, as in the spec's "Content model".
 * Every key is required and unknown keys are rejected, so a typo fails the build.
 */
export const projectFrontmatterSchema = z
  .strictObject({
    slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "must be lowercase words joined by hyphens"),
    title: text,
    /** 1 and up show in the Flight Log, in this order; the community case study uses 0. */
    order: z.number().int().min(0),
    section: projectSectionSchema,
    mission: text,
    role: text,
    duration: text,
    stack: z.array(text).min(1, "must list at least one technology"),
    status: projectStatusSchema,
    repo: optionalLink,
    demo: optionalLink,
    cover: imageIdSchema,
    gallery: z.array(galleryItemSchema).max(3, "must have at most 3 images"),
  })
  .superRefine((value, context) => {
    if (value.section === "flight-log" && value.order < 1) {
      context.addIssue({
        code: "custom",
        path: ["order"],
        message: "must be 1 or more when section is flight-log",
      });
    }
    if (value.section === "about" && value.order !== 0) {
      context.addIssue({
        code: "custom",
        path: ["order"],
        message: "must be 0 when section is about",
      });
    }
  });

export type ProjectFrontmatter = z.infer<typeof projectFrontmatterSchema>;
export type ProjectSection = (typeof PROJECT_SECTIONS)[number];

/** One entry of `content/more-projects.ts`. */
export const moreProjectSchema = z.strictObject({
  name: text,
  description: text.refine((value) => !value.includes("\n"), "must be a single line"),
  repo: httpsUrl,
});

export const moreProjectsSchema = z.array(moreProjectSchema);

export type MoreProject = z.infer<typeof moreProjectSchema>;

/** Turns a Zod error into one readable line per problem: `  - stack: must list …`. */
export function formatIssues(error: z.ZodError): string {
  return error.issues
    .map((issue) => {
      const path = issue.path.length > 0 ? issue.path.join(".") : "(file)";
      return `  - ${path}: ${issue.message}`;
    })
    .join("\n");
}
