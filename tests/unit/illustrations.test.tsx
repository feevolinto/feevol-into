import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { render } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { CabinWindow } from "@/illustrations/CabinWindow";
import { PLANE_HERO_WINDOW, PlaneExterior } from "@/illustrations/PlaneExterior";
import { RunwayPlane } from "@/illustrations/RunwayPlane";
import { RUNWAY_DASH_UNIT, RunwayStrip } from "@/illustrations/RunwayStrip";
import { Skyline, SKYLINE_LAYERS } from "@/illustrations/Skyline";

const dir = join(process.cwd(), "illustrations");
const sources = readdirSync(dir)
  .filter((file) => /\.tsx?$/.test(file))
  .map((file) => [file, readFileSync(join(dir, file), "utf8")] as const);
const css = readFileSync(join(process.cwd(), "styles/globals.css"), "utf8");

const svgs = [
  ["Skyline", Skyline],
  ["PlaneExterior", PlaneExterior],
  ["RunwayPlane", RunwayPlane],
  ["RunwayStrip", RunwayStrip],
] as const;

describe("illustrations", () => {
  it("take every colour from a token that exists", () => {
    for (const [file, source] of sources) {
      expect(source, `${file} has a raw colour`).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(|hsl\(/i);
      for (const [, name] of source.matchAll(/var\((--[\w-]+)/g)) {
        expect(css, `${name} used in ${file}`).toContain(`${name}:`);
      }
    }
  });

  it("use no raster images, external files, filters or blur", () => {
    for (const [file, source] of sources) {
      expect(source, file).not.toMatch(/<image|<filter|feGaussianBlur|href=|url\(["']?http|blur\(/);
    }
  });

  it.each(svgs)(
    "%s is hidden from assistive tech unless it is given a title",
    (_, Illustration) => {
      const { container, rerender } = render(<Illustration />);
      expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
      rerender(<Illustration title="A test title" />);
      const svg = container.querySelector("svg");
      expect(svg).toHaveAttribute("role", "img");
      expect(svg).toHaveAttribute("aria-label", "A test title");
      expect(svg).not.toHaveAttribute("aria-hidden");
    },
  );

  it("stay small", () => {
    const bytes = (node: React.ReactElement) => renderToStaticMarkup(node).length;
    expect(bytes(<Skyline />)).toBeLessThan(16_000);
    expect(bytes(<PlaneExterior />)).toBeLessThan(5_000);
    expect(bytes(<CabinWindow />)).toBeLessThan(3_000);
    expect(bytes(<RunwayPlane />)).toBeLessThan(1_500);
    expect(bytes(<RunwayStrip />)).toBeLessThan(1_500);
  });
});

describe("Skyline", () => {
  it("has one group per layer, in order, each open to a class name", () => {
    const { container } = render(<Skyline layerClassName={{ far: "far-test" }} />);
    const layers = [...container.querySelectorAll("[data-layer]")].map((g) =>
      g.getAttribute("data-layer"),
    );
    expect(layers).toEqual([...SKYLINE_LAYERS]);
    expect(container.querySelector('[data-layer="far"]')).toHaveClass("far-test");
  });

  it("draws lit windows from the token the night theme turns amber", () => {
    const { container } = render(<Skyline />);
    expect(container.querySelectorAll('[fill="var(--illo-window-lit)"]').length).toBe(2);
    expect(css).toMatch(/\[data-theme="night"\] \{[^}]*--illo-window-lit: var\(--accent\)/);
  });

  it("renders the same markup every time", () => {
    expect(renderToStaticMarkup(<Skyline />)).toBe(renderToStaticMarkup(<Skyline />));
  });
});

describe("CabinWindow", () => {
  it("is decorative and keeps the view separate from the frame", () => {
    const { container, getByTestId } = render(
      <CabinWindow>
        <span data-testid="view-content" />
      </CabinWindow>,
    );
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
    const view = container.querySelector('[data-part="view"]');
    expect(view).toContainElement(getByTestId("view-content"));
    expect(container.querySelector('[data-part="frame"]')).not.toContainElement(
      getByTestId("view-content"),
    );
  });

  it("sizes the pane to at least 32% of the container both ways (the 3.2x zoom)", () => {
    // jsdom drops container-query units, so read the server markup. 3:4 pane: 24cqh wide is 32cqh tall.
    const markup = renderToStaticMarkup(<CabinWindow />);
    expect(markup).toContain("width:max(32cqw, 24cqh);aspect-ratio:300 / 400");
    expect(markup).toContain("container-type:size");
  });
});

describe("PlaneExterior", () => {
  it("is one movable group with a row of windows and one amber window", () => {
    const { container } = render(<PlaneExterior planeClassName="plane-test" />);
    expect(container.querySelectorAll('[data-part="plane"]')).toHaveLength(1);
    expect(container.querySelector('[data-part="plane"]')).toHaveClass("plane-test");
    expect(container.querySelectorAll('[data-part="windows"] rect')).toHaveLength(18);
    const hero = container.querySelector('[data-part="hero-window"]');
    expect(hero).toHaveAttribute("fill", "var(--accent)");
    expect(Number(hero?.getAttribute("x")) + 7).toBe(PLANE_HERO_WINDOW.x);
    expect(PLANE_HERO_WINDOW).toEqual({ x: 699, y: 179 });
  });
});

describe("RunwayPlane and RunwayStrip", () => {
  it("turns the plane without using the element's CSS transform", () => {
    const { container } = render(<RunwayPlane heading="down" />);
    expect(container.querySelector("svg")).not.toHaveAttribute("style");
    expect(container.querySelector('[data-part="plane"]')).toHaveAttribute(
      "transform",
      "rotate(180 32 32)",
    );
  });

  it("can drop the shadow for small sizes", () => {
    const { container } = render(<RunwayPlane shadow={false} />);
    expect(container.querySelector('[data-part="shadow"]')).toBeNull();
  });

  it("repeats its dashes on one unit, in a group of their own", () => {
    const { container } = render(<RunwayStrip dashesClassName="dashes-test" />);
    expect(container.querySelector("pattern")).toHaveAttribute("height", String(RUNWAY_DASH_UNIT));
    expect(container.querySelector('[data-part="dashes"]')).toHaveClass("dashes-test");
  });
});
