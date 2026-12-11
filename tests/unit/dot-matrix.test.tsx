import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DotMatrix, dotMatrixColumns } from "@/components/ui/DotMatrix";
import { site } from "@/content/site";
import {
  GLYPH_CHARS,
  GLYPH_COLS,
  GLYPH_ROWS,
  GLYPHS,
  hasGlyph,
  litCells,
  toGlyphText,
} from "@/lib/glyphs";

/** The spec's required set: A-Z, 0-9, `! ' & , . - / ·`, and the space. */
const REQUIRED = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!'&,.-/· "];

describe("glyph map", () => {
  it("covers every required character and nothing else", () => {
    for (const char of REQUIRED) expect(hasGlyph(char), `glyph for "${char}"`).toBe(true);
    expect([...GLYPH_CHARS].sort()).toEqual([...REQUIRED].sort());
  });

  it("draws every glyph on a 5x7 grid of lit and unlit cells", () => {
    for (const char of GLYPH_CHARS) {
      const rows = GLYPHS[char];
      expect(rows, char).toHaveLength(GLYPH_ROWS);
      for (const row of rows) expect(row, char).toMatch(new RegExp(`^[#.]{${GLYPH_COLS}}$`));
    }
  });

  it("gives every character its own shape, and only the space is blank", () => {
    const shapes = GLYPH_CHARS.map((char) => GLYPHS[char].join("/"));
    expect(new Set(shapes).size).toBe(GLYPH_CHARS.length);
    for (const char of GLYPH_CHARS) {
      expect(litCells(char).length > 0, char).toBe(char !== " ");
    }
  });

  it("upper-cases text and turns unknown characters into spaces", () => {
    expect(toGlyphText("Hi! I'm")).toEqual([..."HI! I'M"]);
    expect(toGlyphText("a_b")).toEqual(["A", " ", "B"]);
  });

  it("can draw every string the site puts on a board", () => {
    // Read from content, so a new role with an unsupported character fails here.
    const boardText: string[] = [
      site.logo,
      site.greeting,
      ...site.hero.boardLines,
      site.hero.reducedMotionRole,
      ...site.roles,
      ...Object.values(site.roleShortForms),
    ];
    expect(boardText.length).toBeGreaterThan(8);
    for (const text of boardText) {
      for (const char of text.toUpperCase())
        expect(hasGlyph(char), `"${char}" in ${text}`).toBe(true);
    }
  });
});

describe("DotMatrix", () => {
  it("hides the SVG from assistive tech and renders the same text beside it", () => {
    const { container } = render(<DotMatrix text="Feevol" />);
    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("Feevol")).toHaveClass("visually-hidden");
  });

  it("lets the parent replace or drop the hidden text", () => {
    const { container, rerender } = render(<DotMatrix text="FVLNT" label="Feevol Into" />);
    expect(screen.getByText("Feevol Into")).toBeInTheDocument();
    rerender(<DotMatrix text="FVLNT" label={null} />);
    expect(container.querySelector(".visually-hidden")).toBeNull();
  });

  it("sizes the grid at six columns per character less the last gap", () => {
    expect(dotMatrixColumns(6)).toBe(35);
    const { container } = render(<DotMatrix text="INTO" size="lg" />);
    expect(container.querySelector("svg")).toHaveAttribute("viewBox", "0 0 23 7");
    expect(container.firstElementChild).toHaveStyle({ width: "calc(23 * var(--dot-pitch, 1rem))" });
  });

  it("pads short text to `cols` characters", () => {
    const { container } = render(<DotMatrix text="DEV" cols={10} />);
    expect(container.querySelector("svg")).toHaveAttribute("viewBox", "0 0 59 7");
  });

  it("draws one path per visible character, with one dot per lit cell", () => {
    const { container } = render(<DotMatrix text="A B" offDots={false} />);
    const paths = container.querySelectorAll("svg path");
    expect(paths).toHaveLength(2);
    expect(paths[0]?.getAttribute("d")?.match(/M/g)).toHaveLength(litCells("A").length);
  });

  it("draws smaller unlit dots at sm, where full-size ones turn to haze", () => {
    const off = (size: "sm" | "lg") => {
      const { container } = render(<DotMatrix text="A" size={size} />);
      return Number(container.querySelector("pattern path")?.getAttribute("stroke-width"));
    };
    const lit = Number(
      render(<DotMatrix text="A" />)
        .container.querySelector("svg")
        ?.getAttribute("stroke-width"),
    );
    expect(off("lg")).toBe(lit);
    expect(off("sm")).toBeLessThan(lit * 0.7);
    expect(off("sm")).toBeGreaterThan(0);
  });

  it("animates only when asked", () => {
    const { container, rerender } = render(<DotMatrix text="AB" />);
    const glyph = () => container.querySelector("svg g path");
    expect(glyph()?.getAttribute("style")).toBeNull();
    rerender(<DotMatrix text="AB" animate="flip" />);
    expect(glyph()?.getAttribute("style")).toContain("animation-delay");
  });
});
