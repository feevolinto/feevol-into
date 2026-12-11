import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Blueprint, blueprintNumber } from "@/components/sections/Blueprint";
import { site } from "@/content/site";

// PhotoSlot is an async Server Component, which a synchronous test render cannot resolve.
vi.mock("@/components/ui/PhotoSlot", () => ({
  PhotoSlot: (props: { id: string; ratio?: string; label: string; alt?: string }) => (
    <div
      data-photo-slot={props.id}
      data-ratio={props.ratio}
      data-label={props.label}
      data-alt={props.alt}
    />
  ),
}));

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("Blueprint section", () => {
  it("is a <section> with the anchor id, runway label and a focusable heading", () => {
    const { container } = render(<Blueprint />);
    const root = container.firstElementChild;
    const heading = container.querySelector("#blueprint-heading");

    expect(root?.tagName).toBe("SECTION");
    expect(root).toHaveAttribute("id", "blueprint");
    expect(root).toHaveAttribute("data-runway-label", "BLUEPRINT / How I design");
    expect(root).toHaveAttribute("aria-labelledby", "blueprint-heading");
    expect(heading?.tagName).toBe("H2");
    expect(heading).toHaveAttribute("tabindex", "-1");
    expect(heading?.textContent).toBe("I design with intent.");
  });

  it("draws the blueprint grid behind the content, hidden from assistive tech", () => {
    const { container } = render(<Blueprint />);
    const grid = container.querySelector('[data-illustration="blueprint-grid"]');

    expect(grid).not.toBeNull();
    expect(grid?.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it("lists the four principles without their draft prefix", () => {
    const { container } = render(<Blueprint />);
    const principles = [...container.querySelectorAll('[data-blueprint="principles"] li')];

    expect(principles).toHaveLength(4);
    expect(principles[0]?.textContent).toBe("01Every decision has a reason.");
    expect(principles.every((item) => item.getAttribute("data-todo") === "draft")).toBe(true);
    expect(container.textContent).not.toContain("TODO(feevol) draft");
  });

  it("shows the five process steps in order as an ordered list", () => {
    const { container } = render(<Blueprint />);
    const steps = [...container.querySelectorAll('[data-blueprint="process"] ol > li')].map(
      (step) => step.textContent,
    );

    expect(steps).toEqual(["01Understand", "02Map", "03Sketch", "04Prototype", "05Refine"]);
  });

  it("puts the before-and-after example in IMG-26 at 16:10 with its caption gap", () => {
    const { container } = render(<Blueprint />);
    const slot = container.querySelector('[data-blueprint="example"] figure [data-photo-slot]');
    const caption = container.querySelector('[data-blueprint="example"] figcaption');

    expect(slot).toHaveAttribute("data-photo-slot", "IMG-26");
    expect(slot).toHaveAttribute("data-ratio", "16/10");
    expect(slot).toHaveAttribute("data-alt", site.blueprint.examplePhoto.alt);
    // A gap, not a draft: where gaps show, the note shows, so the missing caption is visible.
    expect(caption).toHaveAttribute("data-todo", "gap");
  });

  it("leaves the drafts, the empty example and its caption out of a production build", () => {
    vi.stubEnv("NEXT_PUBLIC_SHOW_TODOS", "0");
    const { container } = render(<Blueprint />);

    expect(container.querySelector("#blueprint-heading")?.textContent).toBe(
      site.sections.blueprint.plain,
    );
    expect(container.querySelectorAll("[data-todo]")).toHaveLength(0);
    expect(container.querySelector('[data-blueprint="principles"]')).toBeNull();
    // No IMG-26 in public/images, so the example and its heading go.
    expect(container.querySelector('[data-blueprint="example"]')).toBeNull();
    expect(container.querySelectorAll('[data-blueprint="process"] li')).toHaveLength(5);
    expect(container.textContent).not.toContain("TODO(feevol)");
  });
});

describe("blueprintNumber", () => {
  it("pads to two digits from 01", () => {
    expect(blueprintNumber(0)).toBe("01");
    expect(blueprintNumber(4)).toBe("05");
  });
});
