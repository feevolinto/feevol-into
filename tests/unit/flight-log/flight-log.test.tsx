// @vitest-environment node
import { within } from "@testing-library/dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FlightLog } from "@/components/sections/FlightLog";
import { FlightLogCard } from "@/components/sections/FlightLogCard";
import { site } from "@/content/site";
import { getFlightLogProjects, parseProject, type Project } from "@/lib/content";

import { renderServer } from "../helpers/render-server";

vi.mock("@/lib/photo-files", () => ({
  listPhotoFiles: vi.fn(() => []),
  photoBlurDataURL: vi.fn(async () => undefined),
}));

vi.mock("@/lib/content", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/content")>()),
  getFlightLogProjects: vi.fn(),
}));

afterEach(() => {
  vi.unstubAllEnvs();
});

function productionBuild() {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("NEXT_PUBLIC_SHOW_TODOS", "");
  vi.stubEnv("NEXT_PUBLIC_VERCEL_ENV", "");
}

function project(slug: string, order: number, frontmatter: Record<string, string> = {}): Project {
  const fields: Record<string, string> = {
    slug,
    title: `Project ${slug}`,
    order: String(order),
    section: "flight-log",
    mission: `The mission of ${slug}.`,
    role: "Project Manager, Developer, Designer",
    duration: '"TODO(feevol): duration"',
    stack: "[Expo, React Native, TypeScript]",
    status: "In flight",
    repo: "null",
    demo: "null",
    cover: `IMG-0${order + 1}`,
    gallery: "[]",
    ...frontmatter,
  };
  const raw = `---\n${Object.entries(fields)
    .map(([key, value]) => `${key}: ${value}`)
    .join(
      "\n",
    )}\n---\n\n## Mission\n\nm\n\n## Blueprint\n\nb\n\n## Systems map\n\ns\n\n## Engine\n\ne\n\n## Landing\n\nl\n`;
  return parseProject(raw, `${slug}.mdx`);
}

async function card(frontmatter: Record<string, string> = {}, featured = false) {
  const body = await renderServer(
    <ul>
      <FlightLogCard project={project("alpha", 1, frontmatter)} featured={featured} />
    </ul>,
  );
  return { body, ui: within(body), item: body.querySelector("li[data-project]")! };
}

describe("FlightLogCard", () => {
  it("shows the title, mission, stack badges, status and cover from frontmatter", async () => {
    const { item, ui } = await card();
    expect(ui.getByRole("heading", { level: 3 }).textContent).toBe("Project alpha");
    expect(item.textContent).toContain("The mission of alpha.");
    expect(item.querySelector('[data-status="In flight"]')?.textContent).toBe("In flight");
    const chips = [...item.querySelectorAll("li li span")];
    expect(chips.map((chip) => chip.textContent)).toEqual(["Expo", "React Native", "TypeScript"]);
    const cover = item.querySelector('[data-photo-slot="IMG-02"]');
    expect(cover?.textContent).toContain("Project alpha cover");
    expect(cover?.textContent).toContain("16:10");
  });

  it("is clickable through exactly one link, to the case study", async () => {
    const { item } = await card();
    const links = item.querySelectorAll("a");
    expect(links).toHaveLength(1);
    expect(links[0]?.getAttribute("href")).toBe("/work/alpha");
    expect(links[0]?.textContent).toBe(site.flightLog.cardLink);
    expect(links[0]?.classList.contains("card-link")).toBe(true);
  });

  it("ties the link to the project title for screen readers", async () => {
    const { item } = await card();
    const describedBy = item.querySelector("a")?.getAttribute("aria-describedby");
    expect(item.querySelector(`#${describedBy}`)?.textContent).toBe("Project alpha");
  });

  it("shows at most four stack badges", async () => {
    const { item } = await card({ stack: "[One, Two, Three, Four, Five, Six]" });
    const chips = [...item.querySelectorAll("li li span")].map((chip) => chip.textContent);
    expect(chips).toEqual(["One", "Two", "Three", "Four"]);
  });

  it("shows no status badge while the status is a TODO note", async () => {
    const { item } = await card({ status: '"TODO(feevol): is it live?"' });
    expect(item.querySelector("[data-status]")).toBeNull();
    expect(item.textContent).not.toContain("is it live?");
  });

  it("leaves unconfirmed mission and stack out in production", async () => {
    productionBuild();
    const { item } = await card({
      mission: '"TODO(feevol): the mission"',
      stack: '["TODO(feevol): the stack"]',
    });
    expect(item.innerHTML).not.toContain("TODO(feevol)");
    expect(item.querySelector("li li")).toBeNull();
    expect(item.querySelector("h3")?.textContent).toBe("Project alpha");
    expect(item.querySelectorAll("a")).toHaveLength(1);
  });

  it("shows an unconfirmed stack entry as a note, never as a badge", async () => {
    const { item } = await card({ stack: '[Expo, "TODO(feevol): the rest of the stack"]' });
    const chips = [...item.querySelectorAll("li li span")].map((chip) => chip.textContent);
    expect(chips).toEqual(["Expo"]);
    expect(item.querySelector('p[data-todo="gap"]')?.textContent).toContain(
      "the rest of the stack",
    );
  });

  it("marks an unconfirmed mission where gaps show, and strips a draft's prefix", async () => {
    const { item } = await card({ mission: '"TODO(feevol) draft: A drafted mission."' });
    const mission = item.querySelector('[data-todo="draft"]');
    expect(mission?.textContent).toBe("A drafted mission.");
  });

  it("spans the full width only when featured", async () => {
    const featured = await card({}, true);
    const plain = await card();
    expect(featured.item.className).toContain("md:col-span-2");
    expect(plain.item.className).not.toContain("md:col-span-2");
  });
});

describe("FlightLog", () => {
  const five = [1, 2, 3, 4, 5].map((order) => project(`p${order}`, order));

  async function section(projects: Project[]) {
    vi.mocked(getFlightLogProjects).mockReturnValue(projects);
    const body = await renderServer(<FlightLog />);
    return { body, root: body.querySelector("section")! };
  }

  it("keeps the section contract: anchor id, runway label and a focusable heading", async () => {
    const { root } = await section(five);
    expect(root.id).toBe("work");
    expect(root.getAttribute("data-runway-label")).toBe("FLIGHT LOG / Work");
    const heading = root.querySelector("h2");
    expect(heading?.id).toBe("work-heading");
    expect(heading?.getAttribute("tabindex")).toBe("-1");
    expect(root.getAttribute("aria-labelledby")).toBe("work-heading");
  });

  it("shows the two labels and the intro line", async () => {
    const { root } = await section(five);
    expect(root.textContent).toContain("FLIGHT LOG");
    expect(root.textContent).toContain(site.flightLog.intro);
    expect(root.querySelector("h2")?.textContent).toBe(site.flightLog.heading);
  });

  it("renders one card per project, in the order the loader gives, the first featured", async () => {
    const { root } = await section(five);
    const cards = [...root.querySelectorAll("li[data-project]")];
    expect(cards.map((item) => item.getAttribute("data-project"))).toEqual([
      "p1",
      "p2",
      "p3",
      "p4",
      "p5",
    ]);
    expect(cards.map((item) => item.className.includes("md:col-span-2"))).toEqual([
      true,
      false,
      false,
      false,
      false,
    ]);
    const links = [...root.querySelectorAll("a")].map((link) => link.getAttribute("href"));
    expect(links).toEqual(["/work/p1", "/work/p2", "/work/p3", "/work/p4", "/work/p5"]);
  });

  it("adds a card when a project is added, with no code change", async () => {
    const { root } = await section([...five, project("p6", 6)]);
    expect(root.querySelectorAll("li[data-project]")).toHaveLength(6);
  });

  it("uses a two-column grid from md up and one column below", async () => {
    const { root } = await section(five);
    const grid = root.querySelector("ul");
    expect(grid?.className).toContain("grid-cols-1");
    expect(grid?.className).toContain("md:grid-cols-2");
  });

  it("uses token classes only: no hex colours and no dark: classes", async () => {
    const { root } = await section(five);
    expect(root.innerHTML).not.toMatch(/#[0-9a-f]{6}\b/i);
    expect(root.innerHTML).not.toContain("dark:");
  });
});
