import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { renderToStaticMarkup } from "react-dom/server";
import type { ReactElement, ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  CASE_STUDY_SECTIONS,
  ContentError,
  createProjectLoader,
  getAllProjects,
  getFlightLogProjects,
  parseProject,
  renderMdx,
  splitSections,
} from "@/lib/content";

const BODY = `
## Mission

The mission text.

## Blueprint

The blueprint text.

## Systems map

<SystemsMap nodes={[{ id: "app", label: "App" }]} />

## Engine

The engine text.

\`\`\`md
## Landing
\`\`\`

## Landing

The landing text.
`;

type Overrides = { slug: string; order?: number; section?: string; extra?: string; body?: string };

function file({ slug, order = 1, section = "flight-log", extra = "", body = BODY }: Overrides) {
  return `---
slug: ${slug}
title: Project ${slug}
order: ${order}
section: ${section}
mission: A one-line mission.
role: Project Manager, Developer, Designer
duration: "TODO(feevol): duration"
stack: [TypeScript]
status: In flight
repo: null
demo: null
cover: IMG-02
gallery: []
${extra}---
${body}`;
}

const dirs: string[] = [];

function folder(files: Record<string, string>): string {
  const dir = mkdtempSync(path.join(tmpdir(), "fi-content-"));
  dirs.push(dir);
  for (const [name, content] of Object.entries(files)) writeFileSync(path.join(dir, name), content);
  return dir;
}

afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function errorOf(run: () => unknown): string {
  try {
    run();
  } catch (error) {
    expect(error).toBeInstanceOf(ContentError);
    return (error as Error).message;
  }
  throw new Error("expected a ContentError");
}

describe("parseProject", () => {
  it("parses a valid file into frontmatter plus five sections in order", () => {
    const project = parseProject(file({ slug: "alpha" }), "content/projects/alpha.mdx");

    expect(project.slug).toBe("alpha");
    expect(project.status).toBe("In flight");
    expect(project.repo).toBeNull();
    expect(project.sections.map((section) => section.id)).toEqual(
      CASE_STUDY_SECTIONS.map((section) => section.id),
    );
    expect(project.sections[0]?.source).toBe("The mission text.");
    expect(project.sections[4]?.source).toBe("The landing text.");
  });

  it("ignores headings inside fenced code blocks", () => {
    const project = parseProject(file({ slug: "alpha" }), "alpha.mdx");
    expect(project.sections[3]?.source).toContain("## Landing");
  });

  it("fails on bad frontmatter and names the file and the field", () => {
    const message = errorOf(() =>
      parseProject(file({ slug: "alpha" }).replace("In flight", "Shipped"), "alpha.mdx"),
    );
    expect(message).toContain("Invalid content in alpha.mdx");
    expect(message).toContain("status: must be one of: Live | In flight | Archived");
  });

  it("fails on an unknown frontmatter key", () => {
    expect(
      errorOf(() => parseProject(file({ slug: "alpha", extra: "client: Acme\n" }), "alpha.mdx")),
    ).toContain("client");
  });

  it("fails when the frontmatter is missing or is not valid YAML", () => {
    expect(errorOf(() => parseProject(BODY, "alpha.mdx"))).toContain("must start with YAML");
    expect(
      errorOf(() => parseProject(file({ slug: "alpha", extra: "stack: [a\n" }), "alpha.mdx")),
    ).toContain("not valid YAML");
  });

  it("fails when the slug does not match the file name", () => {
    expect(errorOf(() => parseProject(file({ slug: "alpha" }), "beta.mdx"))).toContain(
      'slug: "alpha" does not match the file name',
    );
  });

  it("fails when a section is missing and says which one", () => {
    const body = BODY.replace("## Systems map", "### Systems map");
    const message = errorOf(() => parseProject(file({ slug: "alpha", body }), "alpha.mdx"));
    expect(message).toContain("Invalid content in alpha.mdx");
    expect(message).toContain('section "## Systems map" is missing');
    expect(message).toContain(
      "Expected exactly, in this order: ## Mission, ## Blueprint, ## Systems map, ## Engine, ## Landing.",
    );
  });
});

describe("splitSections", () => {
  it("fails when sections are out of order", () => {
    const body = "## Blueprint\nb\n## Mission\nm\n## Systems map\ns\n## Engine\ne\n## Landing\nl";
    expect(() => splitSections(body)).toThrow(/sections are out of order/);
  });

  it("fails on a repeated, an unknown and an empty section", () => {
    const five = "## Mission\nm\n## Blueprint\nb\n## Systems map\ns\n## Engine\ne\n## Landing\nl";
    expect(() => splitSections(`${five}\n## Landing\nagain`)).toThrow(/appears 2 times/);
    expect(() => splitSections(`${five}\n## Credits\nc`)).toThrow(
      /"## Credits" is not one of the five sections/,
    );
    expect(() => splitSections(five.replace("## Engine\ne", "## Engine\n"))).toThrow(
      /section "## Engine" is empty/,
    );
  });

  it("fails when text comes before the first section", () => {
    expect(() => splitSections(`Intro.\n${BODY}`)).toThrow(/text before the first section/);
  });
});

describe("project loader", () => {
  function sixProjects() {
    return createProjectLoader(
      folder({
        "delta.mdx": file({ slug: "delta", order: 4 }),
        "alpha.mdx": file({ slug: "alpha", order: 1 }),
        "echo.mdx": file({ slug: "echo", order: 5 }),
        "community.mdx": file({ slug: "community", order: 0, section: "about" }),
        "charlie.mdx": file({ slug: "charlie", order: 3 }),
        "bravo.mdx": file({ slug: "bravo", order: 2 }),
        "notes.txt": "not a project",
      }),
    );
  }

  it("returns the Flight Log projects by order, without the community case study", () => {
    const loader = sixProjects();
    expect(loader.getFlightLogProjects().map((project) => project.order)).toEqual([1, 2, 3, 4, 5]);
    expect(loader.getFlightLogProjects().map((project) => project.slug)).toEqual([
      "alpha",
      "bravo",
      "charlie",
      "delta",
      "echo",
    ]);
  });

  it("returns every project in reading order: Flight Log first, then About", () => {
    expect(sixProjects().getProjectSlugs()).toEqual([
      "alpha",
      "bravo",
      "charlie",
      "delta",
      "echo",
      "community",
    ]);
  });

  it("finds a project by slug and returns null for an unknown one", () => {
    const loader = sixProjects();
    expect(loader.getProjectBySlug("charlie")?.title).toBe("Project charlie");
    expect(loader.getProjectBySlug("zulu")).toBeNull();
    expect(loader.getProjectSection("charlie", "engine")?.heading).toBe("Engine");
    expect(loader.getProjectSection("zulu", "engine")).toBeNull();
  });

  it("wraps previous and next through the Flight Log projects only", () => {
    const loader = sixProjects();
    expect(loader.getPreviousProject("alpha")?.slug).toBe("echo");
    expect(loader.getNextProject("alpha")?.slug).toBe("bravo");
    expect(loader.getPreviousProject("charlie")?.slug).toBe("bravo");
    expect(loader.getNextProject("charlie")?.slug).toBe("delta");
    expect(loader.getPreviousProject("echo")?.slug).toBe("delta");
    expect(loader.getNextProject("echo")?.slug).toBe("alpha");
  });

  it("gives the community case study and an unknown slug no previous or next", () => {
    const loader = sixProjects();
    expect(loader.getAdjacentProjects("community")).toEqual({ previous: null, next: null });
    expect(loader.getAdjacentProjects("zulu")).toEqual({ previous: null, next: null });
  });

  it("gives a lone Flight Log project no previous or next", () => {
    const loader = createProjectLoader(folder({ "alpha.mdx": file({ slug: "alpha" }) }));
    expect(loader.getAdjacentProjects("alpha")).toEqual({ previous: null, next: null });
  });

  it("fails the whole load when one file is bad", () => {
    const loader = createProjectLoader(
      folder({
        "alpha.mdx": file({ slug: "alpha", order: 1 }),
        "bravo.mdx": file({
          slug: "bravo",
          order: 2,
          body: BODY.replace("## Landing\n\nThe", "The"),
        }),
      }),
    );
    const message = errorOf(() => loader.getAllProjects());
    expect(message).toContain("bravo.mdx");
    expect(message).toContain('section "## Landing" is missing');
  });

  it("fails when two Flight Log projects share an order", () => {
    const loader = createProjectLoader(
      folder({
        "alpha.mdx": file({ slug: "alpha", order: 2 }),
        "bravo.mdx": file({ slug: "bravo", order: 2 }),
      }),
    );
    expect(errorOf(() => loader.getAllProjects())).toContain(
      "order: 2 is already used by alpha.mdx",
    );
  });

  it("fails when the folder does not exist", () => {
    const loader = createProjectLoader(path.join(tmpdir(), "fi-content-missing"));
    expect(errorOf(() => loader.getAllProjects())).toContain("cannot be read");
  });
});

describe("content/projects", () => {
  it("holds only valid files", () => {
    const projects = getAllProjects();
    expect(projects.length).toBeGreaterThan(0);
    for (const project of projects) expect(project.sections).toHaveLength(5);
    expect(getFlightLogProjects().every((project) => project.section === "flight-log")).toBe(true);
  });
});

async function html(source: string, components = {}): Promise<string | null> {
  const element: ReactElement | null = await renderMdx(source, components);
  return element === null ? null : renderToStaticMarkup(element);
}

describe("renderMdx", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  function productionBuild() {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_SHOW_TODOS", "");
    vi.stubEnv("NEXT_PUBLIC_VERCEL_ENV", "");
  }

  it("renders Markdown to HTML", async () => {
    const output = await html("Some **bold** text.\n\n- one\n- two");
    expect(output).toContain("<p>Some <strong>bold</strong> text.</p>");
    expect(output).toContain("<li>one</li>");
  });

  it("renders a component passed in by name, such as SystemsMap", async () => {
    function SystemsMap({ nodes }: { nodes: { id: string; label: string }[] }) {
      return (
        <figure data-nodes={nodes.length}>{nodes.map((node) => node.label).join(", ")}</figure>
      );
    }
    const project = parseProject(file({ slug: "alpha" }), "alpha.mdx");
    const source = project.sections[2]?.source ?? "";

    expect(await html(source, { SystemsMap })).toBe('<figure data-nodes="1">App</figure>');
  });

  it("fails when the content uses a component that was not provided", async () => {
    const element = await renderMdx("<SystemsMap />");
    expect(() => renderToStaticMarkup(element as ReactElement)).toThrow(
      /Expected component `SystemsMap`/,
    );
  });

  const MIXED = [
    "I built the matching flow.",
    "",
    "TODO(feevol): how many suppliers use it",
    "",
    "TODO(feevol) draft: I chose a chat agent because **forms** were slow.",
    "",
    "- Four user roles",
    "- TODO(feevol): the fifth role",
    "",
    "> TODO(feevol): a quote from a user",
  ].join("\n");

  it("marks gaps and drafts and strips the draft prefix where unconfirmed copy shows", async () => {
    const output = await html(MIXED);
    expect(output).toContain("<p>I built the matching flow.</p>");
    expect(output).toContain('<p data-todo="gap">TODO(feevol): how many suppliers use it</p>');
    expect(output).toContain(
      '<p data-todo="draft">I chose a chat agent because <strong>forms</strong> were slow.</p>',
    );
    expect(output).toContain('<li data-todo="gap">TODO(feevol): the fifth role</li>');
    expect(output).not.toContain("TODO(feevol) draft");
  });

  it("leaves unconfirmed blocks out of a production build and keeps the rest", async () => {
    productionBuild();
    const output = await html(MIXED);
    expect(output).toContain("<p>I built the matching flow.</p>");
    expect(output).toContain("<li>Four user roles</li>");
    expect(output).not.toContain("TODO(feevol)");
    expect(output).not.toContain("chat agent");
    expect(output).not.toContain("<blockquote>");
    expect(output).not.toContain("data-todo");
  });

  it("returns null in production when every block is unconfirmed", async () => {
    productionBuild();
    expect(await html("TODO(feevol): the whole section\n\n- TODO(feevol) draft: one")).toBeNull();
  });

  it("drops a component whose content is unconfirmed in production", async () => {
    productionBuild();
    function Note({ children }: { children: ReactNode }) {
      return <aside>{children}</aside>;
    }
    const source = "Kept.\n\n<Note>TODO(feevol): the note</Note>";
    expect(await html(source, { Note })).toBe("<p>Kept.</p>");
  });

  it("treats a component as unconfirmed when one of its props holds the marker", async () => {
    function Map({ todo, items }: { todo?: string; items: string[] }) {
      return <figure data-note={todo}>{items.join(", ")}</figure>;
    }
    const source = 'Kept.\n\n<Map todo="TODO(feevol): confirm" items={["a", "b"]} />';
    expect(await html(source, { Map })).toBe(
      '<p>Kept.</p>\n<figure data-note="TODO(feevol): confirm">a, b</figure>',
    );

    productionBuild();
    expect(await html(source, { Map })).toBe("<p>Kept.</p>");
    expect(await html('<Map items={["TODO(feevol): name"]} />', { Map })).toBeNull();
  });
});
