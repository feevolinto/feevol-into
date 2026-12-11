// @vitest-environment node
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import sharp from "sharp";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  dotGrid,
  dotifyPortrait,
  dotPortraitState,
  DOT_PORTRAIT_SRC,
  gridToSvg,
  recordedSourceHash,
  sourceHash,
  staleMessage,
  writeDotPortrait,
} from "@/scripts/dotify-portrait";

/**
 * A synthetic test picture, drawn here: white on the left half, black on the right,
 * with a mid-grey band across the bottom fifth. Never a photo of a person.
 */
function syntheticPhoto(width = 400, height = 500, shade = 128): Promise<Buffer> {
  const pixels = Buffer.alloc(width * height * 3);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const value = y >= height * 0.8 ? shade : x < width / 2 ? 255 : 0;
      pixels.fill(value, (y * width + x) * 3, (y * width + x) * 3 + 3);
    }
  }
  return sharp(pixels, { raw: { width, height, channels: 3 } })
    .png()
    .toBuffer();
}

const cell = (grid: Awaited<ReturnType<typeof dotGrid>>, x: number, y: number) =>
  grid.cells[y * grid.cols + x];
const countDots = (svg: string) => (svg.match(/h0/g) ?? []).length;

describe("dotGrid", () => {
  it("makes a 4:5 grid of square cells, 96 x 120 by default", async () => {
    const grid = await dotGrid(await syntheticPhoto());
    expect([grid.cols, grid.rows]).toEqual([96, 120]);
    expect(grid.cells).toHaveLength(96 * 120);
  });

  it("maps white to the brightest level, black to unlit and grey in between", async () => {
    const grid = await dotGrid(await syntheticPhoto(), { cols: 40, knockout: false });
    expect(cell(grid, 5, 10)).toBe(grid.levels);
    expect(cell(grid, 35, 10)).toBe(0);
    const grey = cell(grid, 20, 47) ?? -1;
    expect(grey).toBeGreaterThan(0);
    expect(grey).toBeLessThan(grid.levels);
  });

  it("inverts on request", async () => {
    const grid = await dotGrid(await syntheticPhoto(), { cols: 40, invert: true, knockout: false });
    expect(cell(grid, 5, 10)).toBe(0);
    expect(cell(grid, 35, 10)).toBe(grid.levels);
  });

  it("darkens the mid-tones with a gamma above 1", async () => {
    const photo = await syntheticPhoto();
    const plain = await dotGrid(photo, { cols: 40, gamma: 1, knockout: false });
    const dark = await dotGrid(photo, { cols: 40, gamma: 2.2, knockout: false });
    expect(cell(dark, 20, 47)).toBeLessThan(cell(plain, 20, 47) ?? 0);
  });

  it("crops a photo of another shape to 4:5 instead of stretching the grid", async () => {
    const grid = await dotGrid(await syntheticPhoto(900, 500), { cols: 40 });
    expect([grid.cols, grid.rows]).toEqual([40, 50]);
  });

  it("rejects a column count that would not give whole rows", async () => {
    await expect(dotGrid(await syntheticPhoto(), { cols: 50 })).rejects.toThrow(/multiple of 4/);
  });
});

/**
 * A drawn stand-in for a portrait on a plain light backdrop: a light ground (with a
 * little unevenness), a mid-grey block in the middle, a dark cap on top of it, and
 * inside the block a patch exactly as light as the backdrop. Shapes only.
 */
function standIn(width = 400, height = 500): Promise<Buffer> {
  const pixels = Buffer.alloc(width * height * 3);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      let value = 232 + Math.round(8 * (x / width)); // backdrop, slightly uneven
      const inBlock = x >= 100 && x < 300 && y >= 150 && y < 500;
      if (inBlock) value = y < 220 ? 30 : 150;
      if (x >= 180 && x < 220 && y >= 300 && y < 340) value = 236; // enclosed light patch
      pixels.fill(value, (y * width + x) * 3, (y * width + x) * 3 + 3);
    }
  }
  return sharp(pixels, { raw: { width, height, channels: 3 } })
    .png()
    .toBuffer();
}

describe("background knock-out", () => {
  it("is on by default and unlights the plain backdrop, edge to subject", async () => {
    const grid = await dotGrid(await standIn(), { cols: 40 });
    for (const [x, y] of [
      [0, 0],
      [39, 0],
      [2, 25],
      [37, 40],
      [20, 5],
    ] as const) {
      expect(cell(grid, x, y), `backdrop cell ${x},${y}`).toBe(0);
    }
  });

  it("keeps the subject and stretches its contrast: mid-grey becomes bright, dark stays dark", async () => {
    const grid = await dotGrid(await standIn(), { cols: 40 });
    expect(cell(grid, 20, 40)).toBeGreaterThanOrEqual(grid.levels - 3);
    expect(cell(grid, 20, 40)).toBeGreaterThan(cell(grid, 20, 18) ?? 99);
    expect(cell(grid, 20, 18)).toBe(0);
  });

  it("keeps a backdrop-coloured patch that the backdrop cannot reach", async () => {
    const grid = await dotGrid(await standIn(), { cols: 40 });
    expect(cell(grid, 20, 32)).toBe(grid.levels);
  });

  it("lights the whole backdrop when it is turned off", async () => {
    const grid = await dotGrid(await standIn(), { cols: 40, knockout: false });
    expect(cell(grid, 0, 0)).toBeGreaterThanOrEqual(grid.levels - 1);
    expect(cell(grid, 37, 40)).toBeGreaterThanOrEqual(grid.levels - 1);
  });

  it("draws far fewer dots than the full field", async () => {
    const photo = await standIn();
    const knocked = countDots(await dotifyPortrait(photo));
    const full = countDots(await dotifyPortrait(photo, { knockout: false }));
    expect(knocked).toBeLessThan(full / 2);
  });

  it("uses a gamma of 1.2 by default", async () => {
    const photo = await standIn();
    expect(await dotifyPortrait(photo)).toBe(await dotifyPortrait(photo, { gamma: 1.2 }));
    expect(await dotifyPortrait(photo)).not.toBe(await dotifyPortrait(photo, { gamma: 2.4 }));
  });
});

describe("gridToSvg and dotifyPortrait", () => {
  it("draws one dot per lit cell and none for unlit cells", async () => {
    const photo = await syntheticPhoto();
    const grid = await dotGrid(photo, { cols: 40, knockout: false });
    const lit = grid.cells.filter((level) => level > 0).length;
    expect(lit).toBeGreaterThan(0);
    expect(lit).toBeLessThan(grid.cells.length);
    expect(countDots(gridToSvg(grid, sourceHash(photo)))).toBe(lit);
  });

  it("draws brighter levels as larger, more opaque dots, white only", async () => {
    const svg = await dotifyPortrait(await syntheticPhoto(), { cols: 40, knockout: false });
    const levels = Array.from(
      svg.matchAll(/<path stroke-width="([\d.]+)" stroke-opacity="([\d.]+)"/g),
      (match) => [Number(match[1]), Number(match[2])] as const,
    );
    expect(levels.length).toBeGreaterThanOrEqual(2);
    for (let i = 1; i < levels.length; i += 1) {
      expect(levels[i]?.[0]).toBeGreaterThan(levels[i - 1]?.[0] ?? Infinity);
      expect(levels[i]?.[1]).toBeGreaterThan(levels[i - 1]?.[1] ?? Infinity);
    }
    expect(levels.at(-1)?.[0]).toBeLessThan(1); // dots never touch
    expect(svg).toContain('stroke="white"');
    expect(svg).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(svg).not.toMatch(/<image|<script|href=/);
  });

  it("is a 4:5 SVG that records the photo it was made from", async () => {
    const photo = await syntheticPhoto();
    const svg = await dotifyPortrait(photo);
    expect(svg).toContain('viewBox="-0.5 -0.5 96 120"');
    expect(svg).toContain('width="960" height="1200"');
    expect(recordedSourceHash(svg)).toBe(sourceHash(photo));
  });

  it("gives the same output for the same photo", async () => {
    const photo = await syntheticPhoto();
    expect(await dotifyPortrait(photo)).toBe(await dotifyPortrait(photo));
  });

  it("stays far inside the page-weight budget", async () => {
    // Worst case for size: every cell lit, no two neighbours alike.
    const noise = Buffer.alloc(400 * 500 * 3);
    for (let i = 0; i < noise.length; i += 3) noise.fill(64 + ((i * 7919) % 192), i, i + 3);
    const photo = await sharp(noise, { raw: { width: 400, height: 500, channels: 3 } })
      .png()
      .toBuffer();
    expect((await dotifyPortrait(photo, { knockout: false })).length).toBeLessThan(150 * 1024);
  });
});

describe("files on disk", () => {
  let root: string;
  const svgPath = () => join(root, "public", "dots", "IMG-01.svg");
  const addPhoto = async (name = "IMG-01.png", shade = 128) => {
    mkdirSync(join(root, "public", "images"), { recursive: true });
    writeFileSync(join(root, "public", "images", name), await syntheticPhoto(400, 500, shade));
  };

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "dotify-"));
  });
  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it("does nothing and reports no portrait when there is no photo", async () => {
    expect(dotPortraitState(root)).toEqual({ state: "none" });
    expect(await writeDotPortrait(root)).toMatch(/nothing to make/);
    expect(dotPortraitState(root)).toEqual({ state: "none" });

    mkdirSync(join(root, "public", "images"), { recursive: true });
    writeFileSync(join(root, "public", "images", ".gitkeep"), "");
    writeFileSync(join(root, "public", "images", "IMG-02.png"), "");
    expect(dotPortraitState(root)).toEqual({ state: "none" });
  });

  it("writes the SVG next to the photo and then reports it ready", async () => {
    await addPhoto();
    const before = dotPortraitState(root);
    expect(before.state).toBe("stale");
    if (before.state === "stale") {
      expect(staleMessage(before)).toMatch(/node scripts\/dotify-portrait\.ts/);
    }

    expect(await writeDotPortrait(root)).toMatch(/Wrote public\/dots\/IMG-01\.svg/);
    expect(readFileSync(svgPath(), "utf8")).toContain("<svg");
    expect(dotPortraitState(root)).toEqual({
      state: "ready",
      src: DOT_PORTRAIT_SRC,
      width: 960,
      height: 1200,
    });
  });

  it("reports the SVG stale once the photo is replaced", async () => {
    await addPhoto();
    await writeDotPortrait(root);
    await addPhoto("IMG-01.png", 40);
    const state = dotPortraitState(root);
    expect(state.state).toBe("stale");
    if (state.state === "stale") expect(state.problem).toMatch(/different photo/);
  });

  it("removes a left-over SVG when the photo is gone", async () => {
    await addPhoto();
    await writeDotPortrait(root);
    rmSync(join(root, "public", "images", "IMG-01.png"));
    expect(await writeDotPortrait(root)).toMatch(/Removed/);
    expect(() => readFileSync(svgPath())).toThrow();
  });

  it("accepts every photo type PhotoSlot accepts", async () => {
    for (const name of ["IMG-01.jpg", "IMG-01.JPEG", "IMG-01.webp", "IMG-01.avif"]) {
      mkdirSync(join(root, "public", "images"), { recursive: true });
      writeFileSync(join(root, "public", "images", name), "");
      expect(dotPortraitState(root).state, name).toBe("stale");
      rmSync(join(root, "public", "images", name));
    }
  });
});
