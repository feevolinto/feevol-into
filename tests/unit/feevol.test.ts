import { expect, test } from "vitest";

import { chooseRoam, glideTime } from "@/lib/feevol";

const stop = (element: string, lastVisit: number, away = 500) => ({ element, lastVisit, away });

test("roaming picks among the stops left longest ago, and never stays", () => {
  const stops = [stop("a", 40), stop("b", 10), stop("c", 20), stop("d", 30), stop("e", 50)];
  expect(chooseRoam(stops, "b", () => 0)).toBe("c");
  expect(chooseRoam(stops, "b", () => 0.99)).toBe("d");
  expect(chooseRoam([stop("a", 0)], "a")).toBeUndefined();
});

test("roaming crosses the page when it can", () => {
  const beside = stop("beside", 0, 40);
  expect(chooseRoam([beside, stop("far", 0), stop("x", 9), stop("y", 9)], "x", () => 0)).toBe(
    "far",
  );
  expect(chooseRoam([beside], undefined)).toBe("beside");
});

test("roaming takes near stops first, and the nearest when none is in reach", () => {
  expect(chooseRoam([stop("away", 0, 3000), stop("near", 9)], undefined)).toBe("near");
  expect(chooseRoam([stop("away", 0, 3000), stop("less", 9, 1200)], undefined)).toBe("less");
  expect(chooseRoam([], undefined)).toBeUndefined();
});

test("glides are slow, and longer for a longer way", () => {
  expect(glideTime(50)).toBe(1400);
  expect(glideTime(500)).toBe(2000);
  expect(glideTime(5000)).toBe(3600);
});
