import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Engine, stepNumber } from "@/components/sections/Engine";
import { site } from "@/content/site";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("Engine section", () => {
  it("is a <section> with the anchor id, runway label and a focusable heading", () => {
    const { container } = render(<Engine />);
    const root = container.firstElementChild;
    const heading = container.querySelector("#engine-heading");

    expect(root?.tagName).toBe("SECTION");
    expect(root).toHaveAttribute("id", "engine");
    expect(root).toHaveAttribute("data-runway-label", "ENGINE / How I build");
    expect(root).toHaveAttribute("aria-labelledby", "engine-heading");
    expect(heading?.tagName).toBe("H2");
    expect(heading).toHaveAttribute("tabindex", "-1");
    expect(heading?.textContent).toBe("I build products end to end.");
  });

  it("shows four stack tiles in the spec's order, each with its one-liner", () => {
    const { container } = render(<Engine />);
    const tiles = [...container.querySelectorAll('[data-engine="stack"] li')].map((tile) => ({
      name: tile.querySelector("h4")?.textContent,
      use: tile.querySelector("p")?.textContent,
      draft: tile.querySelector("p")?.getAttribute("data-todo"),
    }));

    expect(tiles.map((tile) => tile.name)).toEqual(["AWS", "React", "Next.js", "Swift"]);
    expect(tiles.map((tile) => tile.name)).toEqual([...site.stack]);
    expect(tiles.every((tile) => tile.use && tile.draft === "draft")).toBe(true);
  });

  it("shows the four ship steps in order as an ordered list", () => {
    const { container } = render(<Engine />);
    const steps = [...container.querySelectorAll('[data-engine="ship"] ol > li')].map(
      (step) => step.textContent,
    );

    expect(steps).toEqual(["01Blueprint", "02Build", "03Test", "04Ship"]);
  });

  it("lists the practices without their draft prefix", () => {
    const { container } = render(<Engine />);
    const practices = [...container.querySelectorAll('[data-engine="practices"] li')];

    expect(practices).toHaveLength(4);
    expect(practices[0]?.textContent).toBe("Ship small, ship often.");
    expect(practices.every((item) => item.getAttribute("data-todo") === "draft")).toBe(true);
    expect(container.textContent).not.toContain("TODO(feevol)");
  });

  it("draws the jet engine as decoration", () => {
    const { container } = render(<Engine />);
    const engine = container.querySelector('[data-illustration="jet-engine"]');

    expect(engine).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelectorAll('svg:not([aria-hidden="true"])')).toHaveLength(0);
  });

  it("leaves every draft out of a production build", () => {
    vi.stubEnv("NEXT_PUBLIC_SHOW_TODOS", "0");
    const { container } = render(<Engine />);

    expect(container.querySelector("#engine-heading")?.textContent).toBe(
      site.sections.engine.plain,
    );
    expect(container.querySelectorAll("[data-todo]")).toHaveLength(0);
    expect(container.querySelector('[data-engine="practices"]')).toBeNull();
    // The stack names and the ship steps are confirmed copy and stay.
    expect(container.querySelectorAll('[data-engine="stack"] h4')).toHaveLength(4);
    expect(container.querySelectorAll('[data-engine="ship"] li')).toHaveLength(4);
    expect(container.textContent).not.toContain("TODO(feevol)");
    expect(container.textContent).not.toContain(" draft:");
  });
});

describe("stepNumber", () => {
  it("pads to two digits from 01", () => {
    expect(stepNumber(0)).toBe("01");
    expect(stepNumber(9)).toBe("10");
  });
});
