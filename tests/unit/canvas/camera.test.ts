import { describe, expect, test } from "vitest";

import {
  type Camera,
  type Point,
  between,
  centreOf,
  easeMove,
  fit,
  overview,
  pan,
  reveal,
  zoom,
} from "@/components/canvas/camera";
import { cameraAt, nearestPlace, placeOf, stops } from "@/components/canvas/stops";
import { WORLD } from "@/content/chapters";

const view = { width: 1440, height: 900 };

const toScreen = (camera: Camera, { x, y }: Point) => ({
  x: x * camera.scale + camera.x,
  y: y * camera.scale + camera.y,
});
const toWorld = (camera: Camera, { x, y }: Point) => ({
  x: (x - camera.x) / camera.scale,
  y: (y - camera.y) / camera.scale,
});

describe("fit", () => {
  const rect = { x: 100, y: 200, width: 1000, height: 500 };

  test("centres the rect in what the insets leave", () => {
    const insets = { top: 100, right: 0, bottom: 0, left: 40 };
    const camera = fit(rect, view, { insets });
    expect(camera.scale).toBeCloseTo(1.4);
    const middle = toScreen(camera, { x: 600, y: 450 });
    expect(middle.x).toBeCloseTo(740);
    expect(middle.y).toBeCloseTo(500);
  });

  test("keeps the top left in view when the smallest scale is still too big", () => {
    const camera = fit(rect, { width: 300, height: 300 }, { min: 1 });
    expect(toScreen(camera, rect)).toEqual({ x: 0, y: 0 });
  });
});

describe("zoom", () => {
  const start = cameraAt(3, view);

  test("keeps the point under the cursor where it is", () => {
    const cursor = { x: 900, y: 300 };
    const before = toWorld(start, cursor);
    const after = toWorld(zoom(start, 1.5, cursor, view), cursor);
    expect(after.x).toBeCloseTo(before.x);
    expect(after.y).toBeCloseTo(before.y);
  });

  test("stops at the overview and at twice the size", () => {
    const middle = { x: 720, y: 450 };
    expect(zoom(start, 0.0001, middle, view).scale).toBe(overview(view).scale);
    expect(zoom(start, 10000, middle, view).scale).toBe(2);
  });
});

test("panning far away stops at the edge of the world", () => {
  const start = cameraAt(0, view);
  const topLeft = centreOf(pan(start, 1e6, 1e6, view), view);
  const bottomRight = centreOf(pan(start, -1e6, -1e6, view), view);
  expect(topLeft.x).toBeCloseTo(0);
  expect(topLeft.y).toBeCloseTo(0);
  expect(bottomRight.x).toBeCloseTo(WORLD.width);
  expect(bottomRight.y).toBeCloseTo(WORLD.height);
});

test("reveal moves only as far as it must", () => {
  const camera = { x: 0, y: 0, scale: 0.5 };
  const insets = { top: 80, right: 20, bottom: 80, left: 20 };
  const inside = { x: 400, y: 400, width: 100, height: 100 };
  const below = { x: 400, y: 1900, width: 100, height: 100 };
  expect(reveal(camera, inside, view, insets)).toEqual(camera);
  expect(reveal(camera, below, view, insets)).toEqual({ x: 0, y: -180, scale: 0.5 });
});

test("a flight starts and ends exactly on its views, and eases in the middle", () => {
  const from = cameraAt(0, view);
  const to = cameraAt(5, view);
  const start = between(from, to, 0, view);
  expect(start.x).toBeCloseTo(from.x);
  expect(start.scale).toBeCloseTo(from.scale);
  expect(between(from, to, 1, view)).toEqual(to);
  expect([easeMove(0), easeMove(0.5), easeMove(1)]).toEqual([0, 0.5, 1]);
});

describe("stops", () => {
  test("the landing fills the window between the header and the toolbar", () => {
    expect(cameraAt(0, view).scale).toBeCloseTo((900 - 36 - 72) / 972);
  });

  test("looking at a stop makes it the nearest one, at every supported size", () => {
    for (const size of [view, { width: 1024, height: 640 }, { width: 2560, height: 1080 }]) {
      stops.forEach((_, place) => {
        expect(nearestPlace(centreOf(cameraAt(place, size), size))).toBe(place);
      });
    }
  });

  test("only our hashes name a place", () => {
    expect(placeOf("")).toBe(0);
    expect(placeOf("#where-it-started")).toBe(1);
    expect(placeOf("#whats-next")).toBe(7);
    expect(placeOf("#content")).toBeUndefined();
  });
});
