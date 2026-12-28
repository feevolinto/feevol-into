import {
  type Camera,
  type Point,
  type Size,
  between,
  centreOf,
  easeMove,
  overview,
  pan,
  reveal,
  zoom,
} from "@/components/canvas/camera";
import { SAFE_AREA, cameraAt, nearestPlace } from "@/components/canvas/stops";

const FLIGHT_MS = 700;
const ZOOM_MS = 200;
const DOT_GAP = 24;

export type View = number | "overview";
/** Where the visitor is. In the overview, `place` is where they came from. */
export type Position = { place: number; overview: boolean };
export type CameraControl = ReturnType<typeof controlCamera>;

/**
 * Owns the camera of a mounted canvas and writes it straight to the DOM, so React does not
 * render per frame. `onPosition` runs only when the position changes.
 */
export function controlCamera(
  viewport: HTMLElement,
  world: HTMLElement,
  dots: HTMLElement,
  onPosition: (position: Position) => void,
  /** Runs with every frame. */
  onDraw: (camera: Camera, size: Size) => void = () => {},
) {
  let size = { width: viewport.clientWidth, height: viewport.clientHeight };
  let camera = cameraAt(0, size);
  /** The view the camera is at or flying to, until the visitor moves it. */
  let view: View | undefined = 0;
  let position: Position = { place: 0, overview: false };
  let frame = 0;
  let onLanded: (() => void) | undefined;
  let settling: ReturnType<typeof setTimeout> | undefined;

  function draw(next: Camera) {
    camera = next;
    world.style.transform = `translate(${next.x}px, ${next.y}px) scale(${next.scale})`;
    // The dots zoom with the world, but their gap stays between 17 and 34 pixels.
    const dotScale = next.scale / 2 ** Math.round(Math.log2(next.scale));
    const gap = DOT_GAP * dotScale;
    dots.style.transform = `translate(${(next.x % gap) - gap}px, ${(next.y % gap) - gap}px) scale(${dotScale})`;
    onDraw(next, size);
  }

  /** A layer of its own while moving; without it afterwards, so text is drawn sharp again. */
  function lift() {
    world.style.willChange = "transform";
    clearTimeout(settling);
    settling = setTimeout(() => (world.style.willChange = ""), 200);
  }

  function report(next: Position) {
    if (next.place === position.place && next.overview === position.overview) return;
    position = next;
    onPosition(next);
  }

  function land() {
    cancelAnimationFrame(frame);
    frame = 0;
    const landed = onLanded;
    onLanded = undefined;
    landed?.();
  }

  function leaveFor(next: Camera) {
    view = undefined;
    const isOverview = next.scale <= overview(size).scale * 1.15;
    report({
      place: isOverview ? position.place : nearestPlace(centreOf(next, size)),
      overview: isOverview,
    });
  }

  function moveByHand(next: Camera) {
    land();
    lift();
    draw(next);
    leaveFor(next);
  }

  function fly(target: Camera, then?: () => void, duration = FLIGHT_MS) {
    land();
    onLanded = then;
    const from = camera;
    const still =
      Math.hypot(target.x - from.x, target.y - from.y) < 1 && target.scale === from.scale;
    if (still || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      draw(target);
      land();
      return;
    }
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, now - start) / duration);
      lift();
      draw(between(from, target, easeMove(t), size));
      if (t < 1) frame = requestAnimationFrame(step);
      else land();
    };
    frame = requestAnimationFrame(step);
  }

  const cameraFor = (target: View) =>
    target === "overview" ? overview(size) : cameraAt(target, size);

  function aim(target: View) {
    view = target;
    report(
      target === "overview"
        ? { place: position.place, overview: true }
        : { place: target, overview: false },
    );
  }

  const resizes = new ResizeObserver(() => {
    const next = { width: viewport.clientWidth, height: viewport.clientHeight };
    if (next.width === size.width && next.height === size.height) return;
    const centre = centreOf(camera, size);
    size = next;
    land();
    draw(
      view === undefined
        ? zoom(
            {
              x: size.width / 2 - centre.x * camera.scale,
              y: size.height / 2 - centre.y * camera.scale,
              scale: camera.scale,
            },
            1,
            { x: size.width / 2, y: size.height / 2 },
            size,
          )
        : cameraFor(view),
    );
  });
  resizes.observe(viewport);
  draw(camera);
  onPosition(position);

  return {
    /** `then` runs on arrival, or at once if the visitor interrupts. */
    flyTo(target: View, then?: () => void) {
      aim(target);
      fly(cameraFor(target), then);
    },
    jumpTo(target: View) {
      aim(target);
      land();
      draw(cameraFor(target));
    },
    /** Brings a place into view, and an element of it that would still be cut off. */
    showElement(place: number, element: Element) {
      const box = element.getBoundingClientRect();
      const rect = {
        x: (box.x - camera.x) / camera.scale,
        y: (box.y - camera.y) / camera.scale,
        width: box.width / camera.scale,
        height: box.height / camera.scale,
      };
      aim(place);
      const target = cameraFor(place);
      fly(place === 0 ? target : reveal(target, rect, size, SAFE_AREA));
    },
    panBy(dx: number, dy: number) {
      moveByHand(pan(camera, dx, dy, size));
    },
    zoomBy(factor: number, about: Point = { x: size.width / 2, y: size.height / 2 }) {
      moveByHand(zoom(camera, factor, about, size));
    },
    /** For the zoom buttons: about the middle, and smoothly. */
    stepZoom(factor: number) {
      const target = zoom(camera, factor, { x: size.width / 2, y: size.height / 2 }, size);
      fly(target, undefined, ZOOM_MS);
      leaveFor(target);
    },
    /** Stops a flight where it is. */
    hold() {
      if (frame) moveByHand(camera);
    },
    destroy() {
      cancelAnimationFrame(frame);
      clearTimeout(settling);
      resizes.disconnect();
      world.style.transform = "";
      world.style.willChange = "";
      dots.style.transform = "";
    },
  };
}
