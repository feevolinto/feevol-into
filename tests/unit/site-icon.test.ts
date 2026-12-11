import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

const file = (name: string) => readFileSync(join(process.cwd(), "app", name));
const css = readFileSync(join(process.cwd(), "styles/globals.css"), "utf8");

/** The value of a token in the dawn theme block. */
function dawnToken(name: string): string {
  const block = /\[data-theme="dawn"\] \{([^}]*)\}/.exec(css)?.[1] ?? "";
  const value = new RegExp(`${name}:\\s*([^;]+);`).exec(block)?.[1];
  if (!value) throw new Error(`No ${name} in the dawn theme`);
  return value.trim();
}

describe("site icon", () => {
  const svg = file("icon.svg").toString("utf8");

  it("is a square SVG with no script, external file or raster image", () => {
    expect(svg).toContain('viewBox="0 0 64 64"');
    expect(svg).not.toMatch(/<script|<image|href=|url\(/);
  });

  it("is well-formed: no double hyphen inside its comment", () => {
    const comment = /<!--([\s\S]*?)-->/.exec(svg)?.[1] ?? "";
    expect(comment).not.toContain("--");
  });

  it("uses the board and accent colours from the tokens, and no others", () => {
    const colours = [...svg.matchAll(/fill="(#[0-9a-f]{6})"/g)].map((match) => match[1]);
    expect(new Set(colours)).toEqual(new Set([dawnToken("--board-bg"), dawnToken("--accent")]));
  });

  it("ships a favicon.ico with 16, 32 and 48px entries", () => {
    const ico = file("favicon.ico");
    // ICONDIR: reserved 0, type 1 (icon), then the image count.
    expect(ico.readUInt16LE(0)).toBe(0);
    expect(ico.readUInt16LE(2)).toBe(1);
    const count = ico.readUInt16LE(4);
    const sizes = Array.from({ length: count }, (_, index) => ico.readUInt8(6 + index * 16));
    expect(sizes).toEqual([16, 32, 48]);
    expect(ico.length).toBeLessThan(8_000);
  });

  it("ships a 180px PNG apple icon", () => {
    const png = file("apple-icon.png");
    expect(png.subarray(1, 4).toString("ascii")).toBe("PNG");
    // IHDR width and height.
    expect(png.readUInt32BE(16)).toBe(180);
    expect(png.readUInt32BE(20)).toBe(180);
  });
});
