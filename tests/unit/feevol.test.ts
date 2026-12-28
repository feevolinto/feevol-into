import { expect, test } from "vitest";

import { chooseReturn, chooseStop } from "@/lib/feevol";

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

test("roaming goes back to the stop left longest ago, and never stays", () => {
  const [a, b, c] = [{}, {}, {}];
  const lastVisit = new Map([
    [a, 30],
    [b, 10],
    [c, 20],
  ]);
  expect(chooseReturn([a, b, c], b, lastVisit)).toBe(c);
  expect(chooseReturn([a, b, c], a, lastVisit)).toBe(b);
  expect(chooseReturn([a], a, lastVisit)).toBeUndefined();
});
