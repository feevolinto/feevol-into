import { expect, test } from "vitest";

import { chooseRoam, chooseStop } from "@/lib/feevol";

const near = { element: "near", visited: true, distance: 10 };
const far = { element: "far", visited: false, distance: 400 };
const farther = { element: "farther", visited: false, distance: 500 };

test("goes to the nearest stop it has not visited", () => {
  expect(chooseStop([farther, near, far], "near")).toBe("far");
});

test("rests when there is nothing new and its stop is still in view", () => {
  expect(chooseStop([near], "near")).toBeUndefined();
});

test("follows the visitor back to a stop it has visited", () => {
  expect(chooseStop([near], "far")).toBe("near");
});

test("has nowhere to go without stops", () => {
  expect(chooseStop([], undefined)).toBeUndefined();
});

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
