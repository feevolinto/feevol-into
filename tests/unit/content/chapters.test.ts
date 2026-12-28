import { expect, test } from "vitest";

import { chapterComponents } from "@/components/chapters";
import { CHAPTER_SIZE, LANDING_CELL, WORLD, cellOrigin, chapters } from "@/content/chapters";

test("the hashes are the published ones, in story order", () => {
  expect(chapters.map((chapter) => chapter.slug)).toEqual([
    "where-it-started",
    "up-for-cs",
    "growing-builders",
    "sharing-what-i-learn",
    "competitions",
    "off-the-clock",
    "whats-next",
  ]);
});

test("the story runs right along the top row, then back along the bottom", () => {
  const path = [LANDING_CELL, ...chapters].map(({ column, row }) => `${column},${row}`);
  expect(path).toEqual(["0,0", "1,0", "2,0", "3,0", "3,1", "2,1", "1,1", "0,1"]);
});

test("every box lies inside the world, centred on the design's columns", () => {
  for (const chapter of chapters) {
    const { x, y } = cellOrigin(chapter);
    expect(x + CHAPTER_SIZE.width / 2).toBe(1030 + 1960 * chapter.column);
    expect(x + CHAPTER_SIZE.width).toBeLessThanOrEqual(WORLD.width);
    expect(y + CHAPTER_SIZE.height).toBeLessThanOrEqual(WORLD.height);
  }
});

test("the registry gives each chapter its own component", () => {
  const components = chapters.map((chapter) => chapterComponents[chapter.id]);
  expect(new Set(components).size).toBe(chapters.length);
});
