import { render } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import RootLayout, { metadata } from "@/app/layout";
import NotFound from "@/app/not-found";
import HomePage from "@/app/page";
import { About } from "@/components/sections/About";
import { Blueprint } from "@/components/sections/Blueprint";
import { Engine } from "@/components/sections/Engine";
import { FlightLog } from "@/components/sections/FlightLog";
import { Hero } from "@/components/sections/Hero";
import { Horizon } from "@/components/sections/Horizon";
import { MAIN_ID, sectionHeadingId } from "@/components/layout/section-contract";
import { site } from "@/content/site";

// The table under "Section specs" in docs/SPEC.md, written out on purpose: the test
// must fail if site.sections drifts from the spec.
const spec = [
  { name: "Hero", Component: Hero, id: "home", label: "DEPARTURE / Home", heading: "H1" },
  {
    name: "FlightLog",
    Component: FlightLog,
    id: "work",
    label: "FLIGHT LOG / Work",
    heading: "H2",
  },
  { name: "Engine", Component: Engine, id: "engine", label: "ENGINE / How I build", heading: "H2" },
  {
    name: "Blueprint",
    Component: Blueprint,
    id: "blueprint",
    label: "BLUEPRINT / How I design",
    heading: "H2",
  },
  { name: "About", Component: About, id: "about", label: "FLIGHT DECK / About", heading: "H2" },
  {
    name: "Horizon",
    Component: Horizon,
    id: "horizon",
    label: "HORIZON / What's next",
    heading: "H2",
  },
] as const;

// next/font needs the Next.js compiler, so the fonts module is replaced in unit tests.
vi.mock("@/styles/fonts", () => ({ fontVariables: "font-sans-var font-mono-var" }));

// PhotoSlot is an async Server Component, which a synchronous test render cannot resolve.
vi.mock("@/components/ui/PhotoSlot", () => ({
  PhotoSlot: ({ id }: { id: string }) => <div data-photo-slot={id} />,
}));

const FOCUSABLE = "a[href], button, input, select, textarea, [tabindex]:not([tabindex='-1'])";

function renderLayout(): Document {
  const html = renderToStaticMarkup(
    <RootLayout>
      <HomePage />
    </RootLayout>,
  );
  return new DOMParser().parseFromString(html, "text/html");
}

describe("section stubs", () => {
  it.each(spec)("$name has the spec's anchor id and runway label on its root", (row) => {
    const { container } = render(<row.Component />);
    const root = container.firstElementChild;

    expect(container.childElementCount).toBe(1);
    expect(root?.tagName).toBe("SECTION");
    expect(root).toHaveAttribute("id", row.id);
    expect(root).toHaveAttribute("data-runway-label", row.label);
  });

  it.each(spec)("$name has a heading that can receive programmatic focus", (row) => {
    const { container } = render(<row.Component />);
    const heading = container.querySelector<HTMLElement>(`#${sectionHeadingId(row.id)}`);

    expect(heading?.tagName).toBe(row.heading);
    expect(heading).toHaveAttribute("tabindex", "-1");
    expect(heading?.textContent?.trim()).not.toBe("");
    expect(container.firstElementChild).toHaveAttribute("aria-labelledby", heading?.id);

    heading?.focus();
    expect(document.activeElement).toBe(heading);
  });
});

describe("site.sections", () => {
  it("lists the six sections in the spec's order", () => {
    expect(Object.keys(site.sections)).toEqual(spec.map((row) => row.id));
    expect(Object.values(site.sections).map((section) => section.id)).toEqual(
      spec.map((row) => row.id),
    );
    expect(Object.values(site.sections).map((section) => section.runwayLabel)).toEqual(
      spec.map((row) => row.label),
    );
  });
});

describe("home page", () => {
  it("renders the six sections in the spec's order", () => {
    const { container } = render(<HomePage />);
    const rendered = [...container.querySelectorAll("section")].map((section) => section.id);

    expect(rendered).toEqual(["home", "work", "engine", "blueprint", "about", "horizon"]);
  });

  it("has exactly one h1", () => {
    const { container } = render(<HomePage />);
    expect(container.querySelectorAll("h1")).toHaveLength(1);
  });
});

describe("root layout", () => {
  // The layout is parsed into a detached document, which jest-dom matchers reject,
  // so these tests read attributes directly.
  it("sets the document language", () => {
    expect(renderLayout().documentElement.getAttribute("lang")).toBe("en");
  });

  it("puts the font variables on <html> and no classes on <body>", () => {
    const doc = renderLayout();

    expect(doc.documentElement.getAttribute("class")).toBe("font-sans-var font-mono-var");
    expect(doc.body.hasAttribute("class")).toBe(false);
  });

  it("applies the shared spacing utilities and no literal spacing values", () => {
    const doc = renderLayout();
    const section = doc.querySelector("section");

    expect(section?.classList.contains("section-y")).toBe(true);
    expect(section?.querySelector(":scope > .page-container")).not.toBeNull();
    expect(doc.body.innerHTML).not.toMatch(/max-w-\[|pl-\[|py-20|py-32/);
  });

  it("puts the skip link first among focusable elements, pointing at main", () => {
    const doc = renderLayout();
    const first = doc.body.querySelector(FOCUSABLE);

    expect(first?.tagName).toBe("A");
    expect(first?.textContent).toBe(site.a11y.skipToContent);
    expect(first?.getAttribute("href")).toBe(`#${MAIN_ID}`);
  });

  it("has one main landmark that the skip link can move focus to, holding the sections", () => {
    const doc = renderLayout();
    const mains = doc.querySelectorAll("main");
    const main = doc.getElementById(MAIN_ID);

    expect(mains).toHaveLength(1);
    expect(main).toBe(mains[0]);
    expect(main?.getAttribute("tabindex")).toBe("-1");
    expect(main?.querySelectorAll(":scope > section")).toHaveLength(6);
  });

  it("mounts the theme script in <head>, the header before main and the footer after it", () => {
    const doc = renderLayout();
    const body = [...doc.body.children].map((element) => element.tagName);

    expect(doc.head.querySelector("script")?.textContent).toContain("data-theme");
    expect(doc.documentElement.hasAttribute("data-theme")).toBe(false);
    expect(body.indexOf("HEADER")).toBeLessThan(body.indexOf("MAIN"));
    expect(body.indexOf("MAIN")).toBeLessThan(body.indexOf("FOOTER"));
    // The intro overlay mounts first (D-011); the skip link is the next element.
    expect(doc.body.firstElementChild?.hasAttribute("data-intro-overlay")).toBe(true);
    expect(body[1]).toBe("A");
  });

  it("gives the page a title and description", () => {
    expect(metadata.title).toMatchObject({ template: `%s · ${site.name}` });
    expect(metadata.description).toBe(site.identityLine);
  });
});

describe("not-found page", () => {
  it("renders its copy from content with a link home", () => {
    const { getByRole } = render(<NotFound />);

    expect(getByRole("heading", { level: 1 })).toHaveTextContent(site.notFound.title);
    expect(getByRole("link", { name: site.notFound.homeLink })).toHaveAttribute("href", "/");
  });
});
