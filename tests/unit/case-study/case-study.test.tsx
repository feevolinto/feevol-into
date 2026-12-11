// @vitest-environment node
import { within } from "@testing-library/dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CaseStudy } from "@/components/case-study/CaseStudy";
import {
  CASE_STUDY_TITLE_ID,
  caseStudyHeadingId,
  caseStudyRunwayLabel,
} from "@/components/case-study/section-contract";
import { site } from "@/content/site";
import { parseProject, type Project } from "@/lib/content";
import { listPhotoFiles } from "@/lib/photo-files";

import { renderServer } from "../helpers/render-server";

vi.mock("@/lib/photo-files", () => ({
  listPhotoFiles: vi.fn(() => []),
  photoBlurDataURL: vi.fn(async () => undefined),
}));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.mocked(listPhotoFiles).mockReturnValue([]);
});

function productionBuild() {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("NEXT_PUBLIC_SHOW_TODOS", "");
  vi.stubEnv("NEXT_PUBLIC_VERCEL_ENV", "");
}

type Options = {
  slug?: string;
  frontmatter?: Record<string, string>;
  sections?: Partial<
    Record<"Mission" | "Blueprint" | "Systems map" | "Engine" | "Landing", string>
  >;
};

function project({ slug = "alpha", frontmatter = {}, sections = {} }: Options = {}): Project {
  const fields: Record<string, string> = {
    slug,
    title: "Alpha",
    order: "1",
    section: "flight-log",
    mission: "A one-line mission.",
    role: "Project Manager, Developer, Designer",
    duration: '"TODO(feevol): how long it took"',
    stack: "[Expo, React Native, TypeScript]",
    status: "In flight",
    repo: "https://github.com/feevolinto/alpha",
    demo: "null",
    cover: "IMG-02",
    gallery: "[IMG-07, IMG-08, IMG-09]",
    ...frontmatter,
  };
  const body: Record<string, string> = {
    Mission: "The mission text.",
    Blueprint: "The blueprint text.",
    "Systems map":
      '<SystemsMap nodes={[{ id: "a", label: "App", kind: "app", x: 0, y: 0 }]} edges={[]} />',
    Engine: "The engine text.\n\nTODO(feevol): the hardest problem",
    Landing: "TODO(feevol): the outcome",
    ...sections,
  };
  const raw = `---\n${Object.entries(fields)
    .map(([key, value]) => `${key}: ${value}`)
    .join("\n")}\n---\n${Object.entries(body)
    .map(([heading, text]) => `\n## ${heading}\n\n${text}\n`)
    .join("")}`;
  return parseProject(raw, `${slug}.mdx`);
}

const neighbour = (slug: string, title: string) =>
  project({ slug, frontmatter: { title, order: "2" } });

async function page(options: Options = {}, nav: { previous?: Project; next?: Project } = {}) {
  const body = await renderServer(
    <CaseStudy
      project={project(options)}
      previous={nav.previous ?? null}
      next={nav.next ?? null}
    />,
  );
  return { body, ui: within(body) };
}

describe("case study top", () => {
  it("has one h1 with the title, focusable from code, and no <main> of its own", async () => {
    const { body } = await page();
    const headings = body.querySelectorAll("h1");
    expect(headings).toHaveLength(1);
    expect(headings[0]?.textContent).toBe("Alpha");
    expect(headings[0]?.id).toBe(CASE_STUDY_TITLE_ID);
    expect(headings[0]?.getAttribute("tabindex")).toBe("-1");
    expect(body.querySelector("main")).toBeNull();
  });

  it("shows the section the project belongs to and its mission", async () => {
    const { body } = await page();
    const header = body.querySelector("header")!;
    expect(header.textContent).toContain("FLIGHT LOG");
    expect(header.textContent).toContain("Work");
    expect(header.textContent).toContain("A one-line mission.");
  });

  it("labels the community case study with the About section", async () => {
    const { body } = await page({ frontmatter: { section: "about", order: "0" } });
    expect(body.querySelector("header")!.textContent).toContain("FLIGHT DECK");
  });

  it("renders the cover through PhotoSlot with the project's cover id", async () => {
    const { body } = await page();
    const slot = body.querySelector('header [data-photo-slot="IMG-02"]');
    expect(slot?.textContent).toContain("Alpha cover");
  });

  it("caps the cover at 960px wide", async () => {
    const { body } = await page();
    const cover = body.querySelector("[data-case-study-cover]");
    expect(cover?.className).toContain("max-w-240");
    expect(cover?.querySelector('[data-photo-slot="IMG-02"]')).not.toBeNull();
  });
});

describe("flight data strip", () => {
  it("is two columns from 360px wide and four from 1024px", async () => {
    const { ui } = await page();
    const strip = ui.getByLabelText(site.caseStudy.dataStripLabel);
    expect(strip.className).toContain("min-[22.5rem]:grid-cols-2");
    expect(strip.className).toContain("lg:grid-cols-4");
  });

  it("shows role, stack and a status badge, and marks an unconfirmed value", async () => {
    const { ui } = await page();
    const strip = ui.getByLabelText(site.caseStudy.dataStripLabel);
    const terms = [...strip.querySelectorAll("dt")].map((term) => term.textContent);
    expect(terms).toEqual(["ROLE", "DURATION", "STACK", "STATUS"]);
    expect(strip.textContent).toContain("Project Manager, Developer, Designer");
    expect(strip.textContent).toContain("Expo · React Native · TypeScript");
    expect(strip.querySelector('[data-status="In flight"]')?.textContent).toBe("In flight");
    expect(strip.querySelector('[data-todo="gap"]')?.textContent).toContain("how long it took");
  });

  it("leaves an unconfirmed value out in production, with its label", async () => {
    productionBuild();
    const { ui } = await page();
    const strip = ui.getByLabelText(site.caseStudy.dataStripLabel);
    const terms = [...strip.querySelectorAll("dt")].map((term) => term.textContent);
    expect(terms).toEqual(["ROLE", "STACK", "STATUS"]);
    expect(strip.querySelector("[data-todo]")).toBeNull();
  });

  it("shows no badge for a status that is still a TODO note", async () => {
    const options = { frontmatter: { status: '"TODO(feevol): is it live?"' } };
    const preview = await page(options);
    expect(preview.body.querySelector("[data-status]")).toBeNull();
    expect(preview.ui.getByLabelText(site.caseStudy.dataStripLabel).textContent).toContain(
      "is it live?",
    );

    productionBuild();
    const production = await page(options);
    expect(production.body.querySelector("[data-status]")).toBeNull();
    expect(production.body.textContent).not.toContain("STATUS");
  });

  it("drops unconfirmed stack entries in production", async () => {
    productionBuild();
    const { body } = await page({ frontmatter: { stack: '["TODO(feevol): the stack"]' } });
    expect(body.textContent).not.toContain("STACK");
  });
});

describe("repo and demo buttons", () => {
  const repoLabel = site.caseStudy.links.repo;
  const demoLabel = site.caseStudy.links.demo;

  it("shows a button only for a link that exists", async () => {
    const { ui } = await page();
    expect(ui.getByRole("link", { name: repoLabel }).getAttribute("href")).toBe(
      "https://github.com/feevolinto/alpha",
    );
    expect(ui.queryByRole("link", { name: demoLabel })).toBeNull();
  });

  it("shows both when both exist", async () => {
    const { ui } = await page({ frontmatter: { demo: "https://alpha.example.com" } });
    expect(ui.getByRole("link", { name: demoLabel }).getAttribute("href")).toBe(
      "https://alpha.example.com",
    );
    expect(ui.getByRole("link", { name: repoLabel })).toBeTruthy();
  });

  it("shows no button for null or for a TODO note, in any build", async () => {
    const { ui } = await page({
      frontmatter: { repo: "null", demo: '"TODO(feevol): the public URL"' },
    });
    expect(ui.queryByRole("link", { name: repoLabel })).toBeNull();
    expect(ui.queryByRole("link", { name: demoLabel })).toBeNull();
  });
});

describe("body sections", () => {
  const ids = ["mission", "blueprint", "systems-map", "engine", "landing"] as const;

  it("renders the five sections with the runway contract", async () => {
    const { body } = await page();
    const sections = [...body.querySelectorAll("section[data-runway-label]")];
    expect(sections.map((section) => section.id)).toEqual([...ids]);
    expect(sections.map((section) => section.getAttribute("data-runway-label"))).toEqual([
      "MISSION / The problem",
      "BLUEPRINT / Design",
      "SYSTEMS MAP / Systems",
      "ENGINE / Build",
      "LANDING / Outcome",
    ]);
    for (const id of ids) {
      const heading = body.querySelector(`#${caseStudyHeadingId(id)}`);
      expect(heading?.tagName).toBe("H2");
      expect(heading?.textContent).toBe(site.caseStudy.sectionLabels[id]);
      expect(heading?.getAttribute("tabindex")).toBe("-1");
      expect(body.querySelector(`section#${id}`)?.getAttribute("aria-labelledby")).toBe(
        caseStudyHeadingId(id),
      );
      expect(caseStudyRunwayLabel(id)).toBe(
        body.querySelector(`section#${id}`)?.getAttribute("data-runway-label"),
      );
    }
  });

  it("renders the systems map from MDX", async () => {
    const { body } = await page();
    expect(body.querySelector("section#systems-map [data-systems-map] svg")).not.toBeNull();
  });

  it("marks unconfirmed blocks where gaps show", async () => {
    const { body } = await page();
    expect(body.querySelector('section#engine [data-todo="gap"]')?.textContent).toContain(
      "the hardest problem",
    );
    expect(body.querySelector("section#landing")).not.toBeNull();
  });

  it("in production drops unconfirmed blocks and skips a section left empty", async () => {
    productionBuild();
    const { body } = await page();
    const sections = [...body.querySelectorAll("section[data-runway-label]")];
    expect(sections.map((section) => section.id)).toEqual([
      "mission",
      "blueprint",
      "systems-map",
      "engine",
    ]);
    expect(body.querySelector("#landing-heading")).toBeNull();
    expect(body.querySelector("section#engine")?.textContent).toContain("The engine text.");
    expect(body.innerHTML).not.toContain("TODO(feevol)");
  });

  it("keeps the heading order: h1, then an h2 per section", async () => {
    const { body } = await page();
    const levels = [...body.querySelectorAll("h1, h2, h3")].map((heading) => heading.tagName);
    expect(levels[0]).toBe("H1");
    expect(levels.slice(1).every((level) => level === "H2")).toBe(true);
  });
});

describe("section spacing (D-053)", () => {
  it("comes from the case-section-y utility, with no literal padding", async () => {
    const { body } = await page();
    const blocks = [
      ...body.querySelectorAll("section[data-runway-label]"),
      body.querySelector('section[aria-labelledby="gallery-heading"]'),
      body.querySelector("nav[aria-label]"),
    ];
    expect(blocks.length).toBeGreaterThan(2);
    for (const block of blocks) {
      expect(block?.className).toContain("case-section-y");
      expect(block?.className).not.toMatch(/\bpy-\d|border-t\b/);
    }
  });
});

describe("gallery", () => {
  const heading = site.caseStudy.galleryHeading;

  it("shows a placeholder for each photo where gaps show", async () => {
    const { body, ui } = await page();
    expect(ui.getByRole("heading", { name: heading })).toBeTruthy();
    const slots = [...body.querySelectorAll("figure [data-photo-slot]")];
    expect(slots.map((slot) => slot.getAttribute("data-photo-slot"))).toEqual([
      "IMG-07",
      "IMG-08",
      "IMG-09",
    ]);
    expect(slots[1]?.textContent).toContain("Alpha gallery 2");
  });

  it("has the same header as the five sections: a mono label over an h2", async () => {
    const { ui } = await page();
    const title = ui.getByRole("heading", { name: heading });
    expect(title.tagName).toBe("H2");
    const label = title.closest("header")?.querySelector("p");
    expect(label?.textContent).toBe(site.caseStudy.galleryLabel);
    expect(label?.className).toContain("label-mono");
  });

  it("is left out in production while it has no photos", async () => {
    productionBuild();
    const { body, ui } = await page();
    expect(ui.queryByRole("heading", { name: heading })).toBeNull();
    expect(body.querySelector('[data-photo-slot="IMG-07"]')).toBeNull();
  });

  it("shows only the photos that exist in production, with confirmed captions", async () => {
    productionBuild();
    vi.mocked(listPhotoFiles).mockReturnValue(["IMG-08.jpg", "IMG-09.jpg"]);
    const { body } = await page({
      frontmatter: {
        gallery:
          '[IMG-07, { id: IMG-08, caption: "The booking screen." }, { id: IMG-09, caption: "TODO(feevol): caption" }]',
      },
    });
    const figures = [...body.querySelectorAll("figure:has([data-photo-slot])")];
    expect(figures).toHaveLength(2);
    expect(figures[0]?.querySelector("figcaption")?.textContent).toBe("The booking screen.");
    expect(figures[0]?.querySelector("img")?.getAttribute("alt")).toBe("The booking screen.");
    expect(figures[1]?.querySelector("figcaption")).toBeNull();
    expect(figures[1]?.querySelector("img")?.getAttribute("alt")).toBe("Alpha gallery 3");
    expect(body.innerHTML).not.toContain("TODO(feevol)");
  });

  it("renders nothing for a project with an empty gallery", async () => {
    const { ui } = await page({ frontmatter: { gallery: "[]" } });
    expect(ui.queryByRole("heading", { name: heading })).toBeNull();
  });
});

describe("bottom links", () => {
  it("links to the previous and next project and back to the Flight Log", async () => {
    const { ui } = await page(
      {},
      { previous: neighbour("echo", "Echo"), next: neighbour("bravo", "Bravo") },
    );
    const nav = within(ui.getByRole("navigation", { name: site.caseStudy.nav.label }));
    expect(nav.getByRole("link", { name: "Echo" }).getAttribute("href")).toBe("/work/echo");
    expect(nav.getByRole("link", { name: "Bravo" }).getAttribute("href")).toBe("/work/bravo");
    expect(nav.getByText(site.caseStudy.nav.previous)).toBeTruthy();
    expect(nav.getByText(site.caseStudy.nav.next)).toBeTruthy();
    expect(
      nav.getByRole("link", { name: site.caseStudy.backToFlightLog }).getAttribute("href"),
    ).toBe("/#work");
  });

  it("gives the community case study only a link back to About", async () => {
    const { ui } = await page({ frontmatter: { section: "about", order: "0" } });
    const nav = within(ui.getByRole("navigation", { name: site.caseStudy.nav.label }));
    const links = nav.getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]?.textContent).toBe(site.caseStudy.backToAbout);
    expect(links[0]?.getAttribute("href")).toBe("/#about");
  });
});
