import { WORLD } from "@/content/chapters";

/** Pure maths, no DOM. A world point p is drawn at p * scale + (x, y) on screen. */
export type Camera = { x: number; y: number; scale: number };
export type Point = { x: number; y: number };
export type Size = { width: number; height: number };
export type Rect = Point & Size;
export type Insets = { top: number; right: number; bottom: number; left: number };

export const NO_INSETS: Insets = { top: 0, right: 0, bottom: 0, left: 0 };
const OVERVIEW_INSETS: Insets = { top: 96, right: 24, bottom: 88, left: 24 };
const MAX_SCALE = 2;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/** Shows all of a rect, centred. If `min` makes it too big, its top left wins. */
export function fit(
  rect: Rect,
  view: Size,
  { insets = NO_INSETS, min = 0, max = MAX_SCALE } = {},
): Camera {
  const width = view.width - insets.left - insets.right;
  const height = view.height - insets.top - insets.bottom;
  const scale = clamp(Math.min(width / rect.width, height / rect.height), min, max);
  return {
    x: insets.left + Math.max(0, (width - rect.width * scale) / 2) - rect.x * scale,
    y: insets.top + Math.max(0, (height - rect.height * scale) / 2) - rect.y * scale,
    scale,
  };
}

export function overview(view: Size): Camera {
  return fit({ x: 0, y: 0, ...WORLD }, view, { insets: OVERVIEW_INSETS });
}

/** The world point in the middle of the screen. */
export function centreOf({ x, y, scale }: Camera, view: Size): Point {
  return { x: (view.width / 2 - x) / scale, y: (view.height / 2 - y) / scale };
}

function lookAt(centre: Point, scale: number, view: Size): Camera {
  return {
    x: view.width / 2 - centre.x * scale,
    y: view.height / 2 - centre.y * scale,
    scale,
  };
}

/** Moves by screen pixels. The middle of the screen never leaves the world. */
export function pan(camera: Camera, dx: number, dy: number, view: Size): Camera {
  const centre = centreOf({ ...camera, x: camera.x + dx, y: camera.y + dy }, view);
  return lookAt(
    { x: clamp(centre.x, 0, WORLD.width), y: clamp(centre.y, 0, WORLD.height) },
    camera.scale,
    view,
  );
}

/** Zooms about a screen point, between the overview and MAX_SCALE. */
export function zoom(camera: Camera, factor: number, about: Point, view: Size): Camera {
  const scale = clamp(camera.scale * factor, overview(view).scale, MAX_SCALE);
  const ratio = scale / camera.scale;
  const zoomed = {
    x: about.x - (about.x - camera.x) * ratio,
    y: about.y - (about.y - camera.y) * ratio,
    scale,
  };
  return pan(zoomed, 0, 0, view);
}

/** The smallest move that brings a world rect inside the insets. Its top left wins. */
export function reveal(camera: Camera, rect: Rect, view: Size, insets: Insets): Camera {
  const left = rect.x * camera.scale + camera.x;
  const top = rect.y * camera.scale + camera.y;
  const right = left + rect.width * camera.scale;
  const bottom = top + rect.height * camera.scale;
  const shift = (start: number, end: number, min: number, max: number) =>
    start < min ? min - start : Math.max(Math.min(0, max - end), min - start);
  return {
    x: camera.x + shift(left, right, insets.left, view.width - insets.right),
    y: camera.y + shift(top, bottom, insets.top, view.height - insets.bottom),
    scale: camera.scale,
  };
}

/** A camera on the way from one to the other: the visible part of the world moves in a line. */
export function between(from: Camera, to: Camera, t: number, view: Size): Camera {
  if (t >= 1) return to;
  const mix = (a: number, b: number) => a + (b - a) * t;
  const a = centreOf(from, view);
  const b = centreOf(to, view);
  const scale = 1 / mix(1 / from.scale, 1 / to.scale);
  return lookAt({ x: mix(a.x, b.x), y: mix(a.y, b.y) }, scale, view);
}

/** The same curve as --ease-move. */
export function easeMove(t: number): number {
  return t < 0.5 ? 8 * t ** 4 : 1 - 8 * (1 - t) ** 4;
}
