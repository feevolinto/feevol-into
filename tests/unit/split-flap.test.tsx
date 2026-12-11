import { readFileSync } from "node:fs";
import { join } from "node:path";

import { render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { changeSequence, flapSequence, SplitFlap } from "@/components/ui/SplitFlap";
import { site } from "@/content/site";
import { hasGlyph } from "@/lib/glyphs";

const css = readFileSync(join(process.cwd(), "components/ui/SplitFlap.module.css"), "utf8");
const tokens = readFileSync(join(process.cwd(), "styles/globals.css"), "utf8");

const tilesOf = (container: HTMLElement) => [...container.querySelectorAll("[data-flap]")];
/** The character a half shows: drawn by CSS from `data-char`, not a text node. */
const shown = (half: Element | undefined) =>
  half?.querySelector("[data-char]")?.getAttribute("data-char") ?? "";
/** The character a tile settles on: its first two halves are the static ones. */
const settled = (tile: Element) => shown(tile.children[0]);

describe("SplitFlap characters", () => {
  it("can show every string the site puts on the board", () => {
    // Read from content, so a new line with an unsupported character fails here.
    const boardText: string[] = [
      site.greeting,
      ...site.hero.boardLines,
      site.hero.reducedMotionRole,
      ...site.roles,
      ...Object.values(site.roleShortForms),
    ];
    expect(boardText.length).toBeGreaterThan(7);
    for (const text of boardText) {
      for (const char of text.toUpperCase())
        expect(hasGlyph(char), `"${char}" in ${text}`).toBe(true);
    }
  });

  it("upper-cases, one tile per character, a blank tile for a space or an unknown character", () => {
    const { container } = render(<SplitFlap text="Hi! I'm" animate="none" />);
    const tiles = tilesOf(container);
    expect(tiles.map(settled).join("|")).toBe("H|I|!||I|'|M");
    expect(tiles[3]).toHaveAttribute("data-flap", "blank");
    const unknown = render(<SplitFlap text="a_b" animate="none" />);
    expect(tilesOf(unknown.container).map(settled)).toEqual(["A", "", "B"]);
  });
});

describe("SplitFlap sizing", () => {
  it("pads a short row to `cols` tiles with blank tiles on the right", () => {
    const { container } = render(<SplitFlap text="INTO" cols={7} animate="none" />);
    const tiles = tilesOf(container);
    expect(tiles).toHaveLength(7);
    expect(tiles.slice(4).every((tile) => tile.getAttribute("data-flap") === "blank")).toBe(true);
    expect(container.firstElementChild).toHaveStyle({ "--cols": "7" });
  });

  it("grows past `cols` rather than cutting text off", () => {
    const { container } = render(<SplitFlap text="FEEVOL" cols={4} animate="none" />);
    expect(tilesOf(container)).toHaveLength(6);
  });

  it("sizes everything from the row's own width, with a fixed tile ratio", () => {
    expect(css).toMatch(/\.root \{[^}]*container-type: inline-size/);
    expect(css).toMatch(
      /\.root \{[^}]*max-width: calc\(var\(--cols\) \* var\(--flap-size, 5rem\)\)/,
    );
    expect(css).toMatch(/\.tile \{[^}]*aspect-ratio: 5 \/ 7/);
  });
});

describe("SplitFlap accessibility", () => {
  it("hides the tiles from assistive tech and renders the same text beside them", () => {
    const { container } = render(<SplitFlap text="Feevol" />);
    expect(container.querySelector("[aria-hidden]")).toContainElement(
      tilesOf(container)[0] as HTMLElement,
    );
    expect(screen.getByText("Feevol")).toHaveClass("visually-hidden");
  });

  it("keeps the tile letters out of the text content, so only the label is text", () => {
    const { container } = render(<SplitFlap text="FEEVOL" label="Feevol Into" />);
    expect(container.textContent).toBe("Feevol Into");
    expect(tilesOf(container).map((tile) => tile.getAttribute("data-char"))).toEqual([..."FEEVOL"]);
    expect(css).toMatch(/\.char::before \{\s*content: attr\(data-char\);/);
  });

  it("lets the parent replace or drop the hidden text", () => {
    const { container, rerender } = render(<SplitFlap text="INTO" label="Feevol Into" />);
    expect(screen.getByText("Feevol Into")).toBeInTheDocument();
    rerender(<SplitFlap text="INTO" label={null} />);
    expect(container.querySelector(".visually-hidden")).toBeNull();
  });
});

describe("SplitFlap animation", () => {
  it("gives each lettered tile a scrambled start and `flips` flips ending on its character", () => {
    const { container } = render(<SplitFlap text="AB" flips={2} />);
    for (const tile of tilesOf(container)) {
      const own = settled(tile);
      // 2 static halves, the start half, 2 falling upper flaps, 2 landing lower flaps.
      expect(tile.children).toHaveLength(7);
      const landing = [...tile.children].slice(-2).map(shown);
      expect(landing.at(-1)).toBe(own);
      const falling = [...tile.children].slice(3, 5).map(shown);
      expect(falling).not.toContain(own);
      expect(falling[1]).toBe(landing[0]);
    }
  });

  it("never scrambles to the tile's own character or repeats one", () => {
    for (const target of ["A", "F", "Z", "0", "9", "!", "'"] as const) {
      for (let index = 0; index < 20; index += 1) {
        const sequence = flapSequence(target, index, 3);
        expect(sequence).not.toContain(target);
        expect(sequence[0]).not.toBe(sequence[1]);
        expect(sequence[1]).not.toBe(sequence[2]);
      }
    }
  });

  it("is the same markup every time (no randomness between server and client)", () => {
    expect(renderToStaticMarkup(<SplitFlap text="FEEVOL" />)).toBe(
      renderToStaticMarkup(<SplitFlap text="FEEVOL" />),
    );
  });

  it("staggers tiles through a custom property, not through JavaScript", () => {
    const { container } = render(<SplitFlap text="ABC" />);
    expect(
      tilesOf(container).map((tile) => (tile as HTMLElement).style.getPropertyValue("--i")),
    ).toEqual(["0", "1", "2"]);
    expect(css).toContain("--start: calc(var(--i) * var(--stagger))");
  });

  it('leaves blank tiles and `animate="none"` rows without flaps', () => {
    const still = render(<SplitFlap text="AB" animate="none" />);
    for (const tile of tilesOf(still.container)) expect(tile.children).toHaveLength(2);
    const padded = render(<SplitFlap text="A" cols={2} />);
    expect(tilesOf(padded.container)[1]?.children).toHaveLength(2);
  });

  it("with `from`, flips each changed tile from its old character, blanks included", () => {
    const { container } = render(<SplitFlap text="BUILDER" from="ENGINEER" cols={9} flips={1} />);
    const tiles = tilesOf(container);
    expect(tiles.map(settled).join("")).toBe("BUILDER");
    // E -> B: the start half is the old character, one landing flap shows the new one.
    const first = [...(tiles[0]?.children ?? [])];
    expect(first).toHaveLength(5);
    expect(shown(first[2])).toBe("E");
    expect(shown(first[3])).toBe("E");
    expect(shown(first[4])).toBe("B");
    // ENGINEER's last R -> blank: the tile flips to blank instead of snapping.
    const blanked = [...(tiles[7]?.children ?? [])];
    expect(tiles[7]).toHaveAttribute("data-flap", "blank");
    expect(blanked).toHaveLength(5);
    expect(shown(blanked[3])).toBe("R");
    expect(shown(blanked[4])).toBe("");
    // Blank before and after: nothing moves.
    expect(tiles[8]?.children).toHaveLength(2);
  });

  it("leaves a tile still when `from` has the same character there", () => {
    const { container } = render(<SplitFlap text="TECH" from="TEAM" flips={1} />);
    const counts = tilesOf(container).map((tile) => tile.children.length);
    expect(counts).toEqual([2, 2, 5, 5]);
  });

  it("builds a change sequence from the old character to the new, with `flips` steps", () => {
    expect(changeSequence("A", "A", 0, 1)).toEqual([]);
    expect(changeSequence("A", " ", 0, 1)).toEqual(["A", " "]);
    const twice = changeSequence(" ", "B", 3, 2);
    expect(twice[0]).toBe(" ");
    expect(twice.at(-1)).toBe("B");
    expect(twice).toHaveLength(3);
  });

  it("animates only transform", () => {
    const frames = css.match(/@keyframes [\s\S]*?\n\}\n/g) ?? [];
    expect(frames).toHaveLength(2);
    for (const block of frames) {
      const properties = [...block.matchAll(/^\s+([a-z-]+):/gm)].map((match) => match[1]);
      expect(new Set(properties)).toEqual(new Set(["transform"]));
    }
  });

  it("shows the final text with no flaps under reduced motion", () => {
    // Every flap, and the scrambled start, carries the `flip` class, and reduced motion removes it.
    expect(css).toMatch(
      /@media \(prefers-reduced-motion: reduce\) \{\s*\.flip \{\s*display: none;/,
    );
    const { container } = render(<SplitFlap text="AB" />);
    for (const tile of tilesOf(container)) {
      const [top, bottom, ...flaps] = [...tile.children];
      // What is left when the flaps are gone is the tile's own character, top and bottom.
      expect(shown(top)).toBe(shown(bottom));
      expect(top?.className).not.toContain("flip");
      expect(bottom?.className).not.toContain("flip");
      expect(flaps.every((flap) => flap.className.includes("flip"))).toBe(true);
    }
  });

  it("holds while the intro plays", () => {
    expect(css).toMatch(
      /html\[data-intro="playing"\]\) \.fall,[\s\S]*animation-play-state: paused/,
    );
  });
});

describe("SplitFlap contrast", () => {
  const luminance = (hex: string) => {
    const channel = (offset: number) => {
      const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
  };
  const contrast = (a: string, b: string) => {
    const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
    return (light + 0.05) / (dark + 0.05);
  };
  const token = (theme: string, name: string) => {
    const block = new RegExp(`\\[data-theme="${theme}"\\] \\{([^}]*)\\}`).exec(tokens)?.[1] ?? "";
    const value = new RegExp(`${name}:\\s*(#[0-9a-f]{6});`).exec(block)?.[1];
    if (!value) throw new Error(`no ${name} in ${theme}`);
    return value;
  };

  it.each(["dawn", "night"])("both letterings pass 4.5:1 on the tile in %s", (theme) => {
    const tile = token(theme, "--flap-bg");
    expect(contrast(token(theme, "--accent"), tile)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token(theme, "--flap-ink"), tile)).toBeGreaterThanOrEqual(4.5);
  });
});
