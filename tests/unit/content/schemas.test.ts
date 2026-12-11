import { describe, expect, it } from "vitest";

import { moreProjects } from "@/content/more-projects";
import { ContentError, getMoreProjects, parseMoreProjects } from "@/lib/content";
import {
  formatIssues,
  isProjectStatus,
  moreProjectsSchema,
  projectFrontmatterSchema,
} from "@/lib/content/schemas";

const valid = {
  slug: "frizko",
  title: "Frizko",
  order: 1,
  section: "flight-log",
  mission: "Agentic cold-storage discovery and matching for Philippine frozen seafood.",
  role: "Project Manager, Developer, Designer",
  duration: "TODO(feevol): duration",
  stack: ["Expo", "React Native", "TypeScript"],
  status: "In flight",
  repo: "https://github.com/feevolinto/frizko",
  demo: null,
  cover: "IMG-02",
  gallery: ["IMG-07", "IMG-08", "IMG-09"],
};

function issuesFor(change: Record<string, unknown>, remove: string[] = []): string {
  const data: Record<string, unknown> = { ...valid, ...change };
  for (const key of remove) delete data[key];
  const result = projectFrontmatterSchema.safeParse(data);
  return result.success ? "" : formatIssues(result.error);
}

describe("projectFrontmatterSchema", () => {
  it("accepts the frontmatter from the spec", () => {
    expect(projectFrontmatterSchema.parse(valid)).toEqual({
      ...valid,
      gallery: [
        { id: "IMG-07", caption: null },
        { id: "IMG-08", caption: null },
        { id: "IMG-09", caption: null },
      ],
    });
  });

  it("accepts gallery entries with a caption, mixed with plain ids", () => {
    const gallery = ["IMG-07", { id: "IMG-08", caption: "TODO(feevol): caption" }];
    expect(projectFrontmatterSchema.parse({ ...valid, gallery }).gallery).toEqual([
      { id: "IMG-07", caption: null },
      { id: "IMG-08", caption: "TODO(feevol): caption" },
    ]);
  });

  it("rejects a gallery entry with a bad id, an empty caption or an unknown key", () => {
    expect(issuesFor({ gallery: [{ id: "frizko.jpg", caption: "x" }] })).toContain("gallery.0");
    expect(issuesFor({ gallery: [{ id: "IMG-07", caption: "" }] })).toContain("gallery.0");
    expect(issuesFor({ gallery: [{ id: "IMG-07", caption: "x", alt: "y" }] })).toContain(
      "gallery.0",
    );
  });

  it("accepts the community case study: order 0, section about, no repo", () => {
    expect(issuesFor({ order: 0, section: "about", repo: null, gallery: [] })).toBe("");
  });

  it("accepts null or a TODO(feevol) note for repo and demo", () => {
    expect(issuesFor({ repo: null, demo: "TODO(feevol): demo link" })).toBe("");
  });

  it("rejects a status outside the enum and names the allowed values", () => {
    expect(issuesFor({ status: "Shipped" })).toContain(
      "status: must be one of: Live | In flight | Archived",
    );
  });

  it("accepts a TODO(feevol) note as status while it is not confirmed", () => {
    expect(issuesFor({ status: "TODO(feevol): is it live?" })).toBe("");
    expect(isProjectStatus("In flight")).toBe(true);
    expect(isProjectStatus("TODO(feevol): is it live?")).toBe(false);
    expect(issuesFor({ status: 3 })).toContain("status: must be one of");
  });

  it("rejects an unknown section", () => {
    expect(issuesFor({ section: "work" })).toContain("section: must be one of: flight-log | about");
  });

  it("rejects a missing required key", () => {
    expect(issuesFor({}, ["mission"])).toContain("mission:");
    expect(issuesFor({}, ["repo"])).toContain("repo:");
    expect(issuesFor({}, ["gallery"])).toContain("gallery:");
  });

  it("rejects an unknown key, so typos do not pass silently", () => {
    expect(issuesFor({ statsu: "Live" })).toContain("statsu");
  });

  it("rejects links that are not https URLs", () => {
    expect(issuesFor({ repo: "github.com/feevolinto/frizko" })).toContain("repo:");
    expect(issuesFor({ demo: "http://example.com" })).toContain("demo:");
    expect(issuesFor({ repo: "" })).toContain("repo:");
  });

  it("rejects cover and gallery values that are not IMG ids", () => {
    expect(issuesFor({ cover: "frizko.jpg" })).toContain("cover: must be a photo id");
    expect(issuesFor({ gallery: ["IMG-7"] })).toContain("gallery.0");
    expect(issuesFor({ gallery: ["IMG-07", "IMG-08", "IMG-09", "IMG-10"] })).toContain(
      "gallery: must have at most 3 images",
    );
  });

  it("rejects an empty stack, a bad slug and a non-integer order", () => {
    expect(issuesFor({ stack: [] })).toContain("stack: must list at least one technology");
    expect(issuesFor({ slug: "Frizko App" })).toContain("slug:");
    expect(issuesFor({ order: 1.5 })).toContain("order:");
    expect(issuesFor({ order: "1" })).toContain("order:");
  });

  it("ties order to section", () => {
    expect(issuesFor({ order: 0 })).toContain(
      "order: must be 1 or more when section is flight-log",
    );
    expect(issuesFor({ order: 2, section: "about" })).toContain(
      "order: must be 0 when section is about",
    );
  });
});

describe("more projects", () => {
  it("validates content/more-projects.ts", () => {
    expect(getMoreProjects()).toEqual(moreProjects);
    expect(getMoreProjects().map((project) => project.name)).toEqual(["Quack", "DevMerge"]);
  });

  it("rejects an entry without a repo link or with a multi-line description", () => {
    expect(moreProjectsSchema.safeParse([{ name: "Quack", description: "x" }]).success).toBe(false);
    expect(
      moreProjectsSchema.safeParse([
        { name: "Quack", description: "one\ntwo", repo: "https://github.com/feevolinto/Quack" },
      ]).success,
    ).toBe(false);
  });

  it("throws a ContentError that names the file and the field", () => {
    expect(() => parseMoreProjects([{ name: "Quack", description: "x", repo: "nope" }])).toThrow(
      ContentError,
    );
    expect(() => parseMoreProjects([{ name: "Quack", description: "x", repo: "nope" }])).toThrow(
      /content\/more-projects\.ts:\n {2}- 0\.repo: must be an https:\/\/ URL/,
    );
  });
});
