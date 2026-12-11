import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { render } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  CABIN_ZOOM,
  cabinCoverScale,
  cabinPaneSize,
  PANE_HEIGHT_CQH,
  PANE_MIN_ASPECT,
  PANE_WIDTH_CQH,
  PANE_WIDTH_CQW,
} from "@/illustrations/cabin-window-geometry";
import { BlueprintGrid } from "@/illustrations/BlueprintGrid";
import { CabinWindow } from "@/illustrations/CabinWindow";
import { HORIZON_LAYERS, HORIZON_LINE, HorizonScene } from "@/illustrations/HorizonScene";
import { JetEngine } from "@/illustrations/JetEngine";
import { PLANE_HERO_WINDOW, PlaneExterior } from "@/illustrations/PlaneExterior";
import { RunwayPlane } from "@/illustrations/RunwayPlane";
import { RUNWAY_DASH_UNIT, RunwayStrip } from "@/illustrations/RunwayStrip";
import { Skyline, SKYLINE_LAYERS } from "@/illustrations/Skyline";
import { TerminalBackdrop } from "@/illustrations/TerminalBackdrop";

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
  ["TerminalBackdrop", TerminalBackdrop],
  ["JetEngine", JetEngine],
  ["BlueprintGrid", BlueprintGrid],
  ["HorizonScene", HorizonScene],
] as const;

describe("illustrations", () => {
  it("take every colour from a token that exists", () => {
    for (const [file, source] of sources) {
      expect(source, `${file} has a raw colour`).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(|hsl\(/i);
      for (const [, name] of source.matchAll(/var\((--[\w-]+)/g)) {
        // A variable the file sets for itself (a size, not a colour) is not a token.
        if (name && source.includes(`"${name}":`)) continue;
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
    expect(bytes(<TerminalBackdrop />)).toBeLessThan(4_000);
    expect(bytes(<JetEngine />)).toBeLessThan(4_000);
    expect(bytes(<BlueprintGrid />)).toBeLessThan(1_500);
    expect(bytes(<HorizonScene />)).toBeLessThan(4_000);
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

  it("writes the tested geometry into its CSS", () => {
    // jsdom drops container-query units, so read the server markup.
    const markup = renderToStaticMarkup(<CabinWindow />);
    expect(markup).toContain(`--pane-w:max(${PANE_WIDTH_CQW}cqw, ${PANE_WIDTH_CQH}cqh)`);
    expect(markup).toContain(`${PANE_HEIGHT_CQH}cqh`);
    expect(markup).toContain(`* ${PANE_MIN_ASPECT})`);
    expect(markup).toContain("container-type:size");
  });

  it("draws nothing over the view", () => {
    const { container } = render(<CabinWindow />);
    const parts = [...container.querySelectorAll("[data-part]")].map((el) =>
      el.getAttribute("data-part"),
    );
    expect(parts.at(-1)).toBe("view");
  });

  describe("3.2x zoom covers the container (D-046)", () => {
    it.each([
      [1440, 900],
      [375, 812],
      [320, 640],
      [768, 1024],
      [1920, 1080],
      [2560, 1080],
      [1024, 1366],
      [360, 800],
    ])("at %i x %i", (width, height) => {
      expect(cabinCoverScale({ width, height })).toBeLessThanOrEqual(CABIN_ZOOM);
    });

    it("for every aspect ratio from 1:5 to 6:1", () => {
      for (let ratio = 1 / 5; ratio <= 6; ratio *= 1.01) {
        const scale = cabinCoverScale({ width: 1000 * ratio, height: 1000 });
        expect(scale, `ratio ${ratio.toFixed(3)}`).toBeLessThanOrEqual(CABIN_ZOOM);
      }
    });

    it("measures a real shortfall: a pane of exactly 1/3.2 of the container would not cover", () => {
      // 450 x 600 in 1440 x 900 is 31.25% wide, but its round ends cut the corners.
      const r = 225;
      const straight = 300 - r;
      const x = 1440 / 6.4;
      const y = 900 / 6.4;
      expect(x <= r && (y <= straight || x * x + (y - straight) ** 2 <= r * r)).toBe(false);
    });

    it("keeps the pane a pill, taller than wide, and inside the container with its frame", () => {
      for (const [width, height] of [
        [1440, 900],
        [1920, 1080],
        [375, 812],
        [768, 1024],
      ] as const) {
        const pane = cabinPaneSize({ width, height });
        expect(pane.height / pane.width).toBeGreaterThanOrEqual(1.15 - 1e-9);
        expect(pane.height / pane.width).toBeLessThanOrEqual(4 / 3 + 1e-9);
        // The frame adds 10% of the pane's width on each side.
        expect(pane.width * 1.2).toBeLessThanOrEqual(width);
        expect(pane.height + pane.width * 0.2).toBeLessThanOrEqual(height);
      }
    });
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

  it("has a brand tone for light surfaces", () => {
    const { container } = render(<RunwayPlane tone="brand" />);
    expect(container.querySelector('[data-part="plane"]')).toHaveAttribute("fill", "var(--brand)");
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

describe("set 2", () => {
  it("TerminalBackdrop keeps outside, floor and frames in separate layers", () => {
    const { container } = render(<TerminalBackdrop />);
    const layers = [...container.querySelectorAll("[data-layer]")].map((g) =>
      g.getAttribute("data-layer"),
    );
    expect(layers).toEqual(["outside", "floor", "frames"]);
  });

  it("JetEngine names its stages in flow order and keeps amber to the combustor", () => {
    const { container } = render(<JetEngine />);
    const parts = [...container.querySelectorAll("[data-part]")].map((g) =>
      g.getAttribute("data-part"),
    );
    expect(parts).toEqual([
      "shadow",
      "pylon",
      "cowl",
      "core",
      "fan",
      "compressor",
      "combustor",
      "turbine",
    ]);
    const amber = container.querySelectorAll('[fill="var(--accent)"]');
    expect(amber).toHaveLength(1);
    expect(amber[0]).toHaveAttribute("data-part", "combustor");
  });

  it("BlueprintGrid draws in px with a major line every few cells", () => {
    const { container } = render(<BlueprintGrid cell={20} majorEvery={4} />);
    expect(container.querySelector("svg")).not.toHaveAttribute("viewBox");
    const sizes = [...container.querySelectorAll("pattern")].map((p) => p.getAttribute("width"));
    expect(sizes).toEqual(["20", "80"]);
  });

  it("HorizonScene has its layers in order and nothing but sky in the upper part", () => {
    const { container } = render(<HorizonScene layerClassName={{ runway: "runway-test" }} />);
    const layers = [...container.querySelectorAll("[data-layer]")].map((g) =>
      g.getAttribute("data-layer"),
    );
    expect(layers).toEqual([...HORIZON_LAYERS]);
    expect(container.querySelector('[data-layer="runway"]')).toHaveClass("runway-test");
    // Every y coordinate drawn outside the sky layer sits below the calm zone.
    const calmLimit = 470;
    for (const group of container.querySelectorAll('[data-layer]:not([data-layer="sky"])')) {
      for (const path of group.querySelectorAll("path")) {
        const numbers = (path.getAttribute("d") ?? "").match(/[MLHV]-?[\d.]+(?: -?[\d.]+)?/g) ?? [];
        for (const token of numbers) {
          const parts = token.slice(1).trim().split(" ").map(Number);
          const y = token[0] === "V" ? parts[0] : token[0] === "H" ? undefined : parts[1];
          if (y !== undefined)
            expect(y, `${group.getAttribute("data-layer")} ${token}`).toBeGreaterThan(calmLimit);
        }
      }
    }
    expect(HORIZON_LINE).toBe(600);
  });

  it("HorizonScene keeps the tower and the sun whole in a phone-shaped box", () => {
    // xMidYMax slice in a 320 x 900 box shows the middle 810 * 320 / 900 = 288 units.
    const half = (810 * 320) / 900 / 2;
    const [left, right] = [720 - half, 720 + half];
    const { container } = render(<HorizonScene />);
    const orb = container.querySelector('[data-layer="orb"] circle');
    const cx = Number(orb?.getAttribute("cx"));
    const r = Number(orb?.getAttribute("r"));
    expect(cx - r).toBeGreaterThanOrEqual(left);
    expect(cx + r).toBeLessThanOrEqual(right);
    // The tower's own shapes (the second path on is the tower; the first is its shadow).
    const tower = [...container.querySelectorAll('[data-layer="tower"] path')].slice(1);
    for (const path of tower) {
      const xs = [...(path.getAttribute("d") ?? "").matchAll(/[MH](-?[\d.]+)/g)].map((m) =>
        Number(m[1]),
      );
      expect(Math.min(...xs)).toBeGreaterThanOrEqual(left);
      expect(Math.max(...xs)).toBeLessThanOrEqual(right);
    }
  });

  it("JetEngine's shadow ends inside the viewBox", () => {
    const { container } = render(<JetEngine />);
    const shadow = container.querySelector('[data-part="shadow"] path');
    const numbers = (shadow?.getAttribute("d") ?? "").match(/-?[\d.]+/g)?.map(Number) ?? [];
    const reach = Number(shadow?.getAttribute("stroke-width")) / 2;
    // Pairs of x, y after M and L, plus the H values; the stroke adds `reach` all round.
    expect(Math.max(...numbers) + reach).toBeLessThanOrEqual(960);
    expect(310 + reach).toBeLessThanOrEqual(480);
  });
});
