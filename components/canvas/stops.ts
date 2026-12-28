import {
  type Camera,
  type Insets,
  type Point,
  type Rect,
  type Size,
  NO_INSETS,
  fit,
} from "@/components/canvas/camera";
import { CHAPTER_SIZE, cellOrigin, chapters } from "@/content/chapters";

/** Clear of the header above and the toolbar below. */
export const SAFE_AREA: Insets = { top: 72, right: 24, bottom: 76, left: 24 };

/** The landing fills a 1440 x 900 window exactly. canvas.module.css has the same numbers. */
const LANDING: Rect = { x: 261, y: 170, width: 1555, height: 972 };

/** Room above the box for the name tab, and for photos that hang over the top. */
const HEADROOM = 112;
/** The Innovation Cup photo stands higher than the rest and would sit under the navigation. */
const TALL_HEADROOM = 176;

type Stop = { hash: string; label: string; rect: Rect };

/** Where the camera can stop, in story order. A "place" is an index into this list. */
export const stops: readonly Stop[] = [
  { hash: "", label: "Hello", rect: LANDING },
  ...chapters.map((chapter) => {
    const { x, y } = cellOrigin(chapter);
    const headroom = chapter.id === "growingBuilders" ? TALL_HEADROOM : HEADROOM;
    return {
      hash: `#${chapter.slug}`,
      label: chapter.label,
      rect: { x, y: y - headroom, width: CHAPTER_SIZE.width, height: headroom + 966 },
    };
  }),
];

/** Undefined for a hash that is not ours, such as the skip link's. */
export function placeOf(hash: string): number | undefined {
  const place = stops.findIndex((stop) => stop.hash === hash);
  return place < 0 ? undefined : place;
}

/** Clears the open folder from the header and the sentence from the toolbar. Also in canvas.module.css. */
const LANDING_INSETS: Insets = { ...NO_INSETS, top: 36, bottom: 72 };

export function cameraAt(place: number, view: Size): Camera {
  const { rect } = stops[place]!;
  return place === 0
    ? fit(rect, view, { insets: LANDING_INSETS, max: 1.5 })
    : fit(rect, view, { insets: SAFE_AREA, min: 0.6, max: 1.25 });
}

export function nearestPlace({ x, y }: Point): number {
  const distances = stops.map(({ rect }) =>
    Math.hypot(rect.x + rect.width / 2 - x, rect.y + rect.height / 2 - y),
  );
  return distances.indexOf(Math.min(...distances));
}
