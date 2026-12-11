import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { duration, ease } from "@/styles/motion";

// Vitest runs from the repo root.
const css = readFileSync(resolve(process.cwd(), "styles/globals.css"), "utf8");

/** Colour tokens the spec's "Color tokens" table requires in both themes. */
const SPEC_TOKENS = [
  "--sky-top",
  "--sky-bottom",
  "--surface",
  "--surface-muted",
  "--ink",
  "--ink-muted",
  "--brand",
  "--shadow",
  "--accent",
  "--board-bg",
  "--board-dot-off",
];

function declarations(selector: string): Map<string, string> {
  const start = css.indexOf(`${selector} {`);
  if (start === -1) throw new Error(`No block for ${selector}`);
  const body = css.slice(css.indexOf("{", start) + 1, css.indexOf("}", start));
  const found = new Map<string, string>();
  for (const match of body.matchAll(/(--[\w-]+):\s*([^;]+);/g)) {
    const [, name, value] = match;
    if (name && value) found.set(name, value.trim());
  }
  return found;
}

const themes = {
  dawn: declarations('[data-theme="dawn"]'),
  night: declarations('[data-theme="night"]'),
};

function luminance(hex: string): number {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error(`Not a 6-digit hex colour: ${hex}`);
  const channel = (offset: number) => {
    const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

const BODY = 4.5;
const LARGE = 3;
const SURFACES = ["--surface", "--surface-muted", "--sky-top", "--sky-bottom"];

/** Every text/background pairing the site may use: [text, background, minimum]. */
const PAIRINGS: Record<keyof typeof themes, [string, string, number][]> = {
  dawn: [
    ...SURFACES.map((bg): [string, string, number] => ["--ink", bg, BODY]),
    ["--ink-muted", "--surface", BODY],
    ["--ink-muted", "--surface-muted", BODY],
    ["--ink-muted", "--sky-top", BODY],
    ["--ink-muted", "--sky-bottom", LARGE],
    ["--brand", "--surface", BODY],
    ["--brand", "--surface-muted", BODY],
    ["--brand", "--sky-top", BODY],
    ["--brand", "--sky-bottom", LARGE],
    ["--on-brand", "--brand", BODY],
    ["--on-accent", "--accent", BODY],
    ["--accent", "--board-bg", BODY],
  ],
  night: [
    ...["--ink", "--ink-muted", "--brand"].flatMap((text) =>
      SURFACES.map((bg): [string, string, number] => [text, bg, BODY]),
    ),
    ["--on-brand", "--brand", BODY],
    ["--on-accent", "--accent", BODY],
    ["--accent", "--board-bg", BODY],
  ],
};

describe("design tokens", () => {
  it("defines every spec colour token in both themes", () => {
    for (const tokens of Object.values(themes)) {
      for (const name of SPEC_TOKENS) expect(tokens.has(name), name).toBe(true);
    }
  });

  it("defines exactly the same tokens in dawn and night", () => {
    expect([...themes.night.keys()].sort()).toEqual([...themes.dawn.keys()].sort());
  });

  it("makes dawn the default when no data-theme is set", () => {
    expect(css).toMatch(/:root,\s*\[data-theme="dawn"\] \{/);
  });

  it("exposes every theme colour as a Tailwind colour", () => {
    for (const name of themes.dawn.keys()) {
      if (name === "--shadow-soft") continue; // used through shadow-card only
      if (name.startsWith("--illo-")) continue; // illustration-only, read with var() in SVG
      expect(css, name).toContain(`var(${name});`);
    }
  });

  describe.each(Object.entries(themes))("%s contrast", (theme, tokens) => {
    const value = (name: string) => {
      const hex = tokens.get(name);
      if (!hex) throw new Error(`${theme} is missing ${name}`);
      return hex;
    };

    it.each(PAIRINGS[theme as keyof typeof themes])(
      "%s on %s is at least %s:1",
      (text, bg, min) => {
        expect(contrast(value(text), value(bg))).toBeGreaterThanOrEqual(min);
      },
    );

    it.each([...SURFACES, "--board-bg"])("focus ring is visible on %s", (bg) => {
      // The amber ring or the backing ring under it must reach 3:1 against the
      // surface, and the two rings must reach 3:1 against each other.
      const ring = Math.max(
        contrast(value("--accent"), value(bg)),
        contrast(value("--focus-backing"), value(bg)),
      );
      expect(ring).toBeGreaterThanOrEqual(3);
      expect(contrast(value("--accent"), value("--focus-backing"))).toBeGreaterThanOrEqual(3);
    });
  });
});

describe("type, radius and motion tokens", () => {
  const px = (rem: string) => parseFloat(rem) * 16;

  it.each([
    ["display", 64, 88],
    ["h1", 44, 56],
    ["h2", 32, 40],
    ["h3", 22, 26],
    ["body", 17, 18],
    ["mono", 13, 14],
  ])("--text-%s runs from %spx to %spx and meets both ends", (name, min, max) => {
    const match = css.match(
      new RegExp(
        `--text-${name}: clamp\\(([\\d.]+)rem, ([\\d.]+)rem \\+ ([\\d.]+)vw, ([\\d.]+)rem\\)`,
      ),
    );
    if (!match) throw new Error(`--text-${name} is not a clamp()`);
    const [, lo = "", base = "", slope = "", hi = ""] = match;
    expect(px(lo)).toBe(min);
    expect(px(hi)).toBe(max);
    const at = (viewport: number) => px(base) + (parseFloat(slope) / 100) * viewport;
    expect(at(375)).toBeCloseTo(min, 1);
    expect(at(1280)).toBeCloseTo(max, 1);
  });

  it("has the spec's label spacing, radii and section padding", () => {
    expect(css).toContain("--tracking-label: 0.08em;");
    expect(css).toContain("--spacing: 0.25rem;");
    expect(css).toContain("--container-content: 75rem;");
    expect(css).toContain("--radius-control: 0.5rem;");
    expect(css).toContain("--radius-card: 1rem;");
    expect(css).toContain("--space-section: 5rem;");
    expect(css).toContain("--space-section: 8rem;");
    expect(css).toContain("--space-gutter-start: 4.5rem;");
  });

  it("keeps CSS and JavaScript motion tokens in step", () => {
    for (const [name, seconds] of Object.entries(duration)) {
      expect(css).toContain(`--duration-${name}: ${seconds * 1000}ms;`);
    }
    for (const [name, points] of Object.entries(ease)) {
      expect(css).toContain(`--ease-${name}: cubic-bezier(${points.join(", ")});`);
    }
  });

  it("names the reading measure and the case study rhythm once (D-051, D-053)", () => {
    expect(css).toMatch(/@utility measure \{\s*max-width: 60ch;/);
    expect(css).toMatch(
      /@utility case-section-y \{\s*padding-block: 3rem;\s*border-top: 1px solid var\(--border\);[\s\S]*?min-width: 64rem[\s\S]*?padding-block: 4rem;/,
    );
  });

  it("turns motion off globally for prefers-reduced-motion", () => {
    expect(css).toMatch(
      /@media \(prefers-reduced-motion: reduce\)[\s\S]*transition-duration: 0\.01ms !important/,
    );
  });
});
