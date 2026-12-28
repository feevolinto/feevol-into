import { expect, test } from "vitest";

import { type Box, planBuild } from "@/components/canvas/buildPlan";

const grid = (count: number): Box[] =>
  Array.from({ length: count }, (_, index) => ({
    x: (index % 5) * 300,
    y: Math.floor(index / 5) * 300,
    width: 220,
    height: 180,
  }));

test.each([1, 3, 8, 15])("%i pieces are each carried once", (count) => {
  const { groups, agents, end } = planBuild(grid(count), 4);
  const carried = agents.flat().flatMap(({ group }) => groups[group]!.members);
  expect(carried.toSorted((a, b) => a - b)).toEqual(grid(count).map((_, index) => index));
  expect(agents).toHaveLength(Math.min(4, count));
  expect(end).toBeLessThan(3500);
});

test("an agent finishes one drag before it sets off for the next", () => {
  for (const jobs of planBuild(grid(15), 4).agents) {
    jobs.forEach(({ start, grab, pull, drop }, index) => {
      expect(start).toBeGreaterThanOrEqual(jobs[index - 1]?.drop ?? 0);
      expect(grab).toBeGreaterThan(start);
      expect(pull).toBeGreaterThan(grab);
      expect(drop).toBeGreaterThan(pull);
    });
  }
});

test("everything is pulled from a visible distance away", () => {
  for (const { from } of planBuild(grid(15), 4).agents.flat())
    expect(Math.hypot(from.x, from.y)).toBeCloseTo(300);
});

test("a chapter without pieces is done at once", () => {
  expect(planBuild([], 4).agents).toEqual([]);
});
