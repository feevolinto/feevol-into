import type { Point } from "@/components/canvas/camera";
import type { CameraControl } from "@/components/canvas/controlCamera";

/** Further than this and a press is a drag, not a click. */
const DRAG_PX = 5;
const KEY_STEP = 60;

const CONTROLS =
  "a, button, input, textarea, select, label, summary, [contenteditable], [role=slider]";
/** Controls that use the arrow keys themselves. */
const ARROW_CONTROLS =
  "input, textarea, select, [contenteditable], [role=slider], [role=tab], [role=radio], dialog";

/** The nearest element inside the canvas that can scroll, if any. */
function scrollerOf(target: Element, canvas: Element): Element | undefined {
  for (let el: Element | null = target; el && el !== canvas; el = el.parentElement) {
    const { overflowX, overflowY } = getComputedStyle(el);
    if (/auto|scroll/.test(overflowY) && el.scrollHeight > el.clientHeight) return el;
    if (/auto|scroll/.test(overflowX) && el.scrollWidth > el.clientWidth) return el;
  }
}

const arrows: Record<string, [number, number]> = {
  ArrowLeft: [KEY_STEP, 0],
  ArrowRight: [-KEY_STEP, 0],
  ArrowUp: [0, KEY_STEP],
  ArrowDown: [0, -KEY_STEP],
};

/** The pointer clicks things and pans from empty space. The hand pans from anywhere. */
export type Tool = "pointer" | "hand";

/** Pan, pinch, wheel and keyboard, and keeping the focused element in view. */
export function watchGestures(
  canvas: HTMLElement,
  world: HTMLElement,
  camera: CameraControl,
  getTool: () => Tool,
) {
  const listeners = new AbortController();
  const { signal } = listeners;
  const pointers = new Map<number, Point>();
  let canPan = false;
  let dragged = false;

  function release(id: number) {
    if (!pointers.delete(id) || pointers.size > 0) return;
    // The click of this press comes right after; one from the keyboard later must get through.
    setTimeout(() => (dragged = false));
  }

  canvas.addEventListener(
    "pointerdown",
    (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      const target = event.target as Element;
      pointers.delete(event.pointerId);
      if (pointers.size === 0) {
        dragged = false;
        canPan =
          !target.closest("[data-canvas-ui]") &&
          (getTool() === "hand" || (!target.closest(CONTROLS) && !scrollerOf(target, canvas)));
        if (canPan) camera.hold();
      }
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    },
    { signal },
  );

  window.addEventListener(
    "pointermove",
    (event) => {
      const before = pointers.get(event.pointerId);
      if (!before) return;
      if (event.pointerType === "mouse" && event.buttons === 0) return release(event.pointerId);
      const now = { x: event.clientX, y: event.clientY };

      if (pointers.size === 1) {
        if (!canPan) return;
        if (!dragged) {
          if (Math.hypot(now.x - before.x, now.y - before.y) < DRAG_PX) return;
          dragged = true;
          canvas.setPointerCapture(event.pointerId);
        }
        camera.panBy(now.x - before.x, now.y - before.y);
      } else if (pointers.size === 2) {
        const other = [...pointers].find(([id]) => id !== event.pointerId)![1];
        const spread = (p: Point) => Math.max(1, Math.hypot(p.x - other.x, p.y - other.y));
        dragged = true;
        canPan = true; // the finger that stays goes on panning
        camera.panBy((now.x - before.x) / 2, (now.y - before.y) / 2);
        camera.zoomBy(spread(now) / spread(before), {
          x: (now.x + other.x) / 2,
          y: (now.y + other.y) / 2,
        });
      }
      pointers.set(event.pointerId, now);
    },
    { signal },
  );

  for (const type of ["pointerup", "pointercancel"] as const) {
    window.addEventListener(type, (event) => release(event.pointerId), { signal });
  }

  canvas.addEventListener(
    "click",
    (event) => {
      // A click made with the keyboard has no detail, and always counts.
      const held =
        getTool() === "hand" && event.detail > 0 && world.contains(event.target as Element);
      if (!dragged && !held) return;
      event.preventDefault();
      event.stopPropagation();
    },
    { capture: true, signal },
  );

  // The browser's own drag of a picture or a link would swallow the pan.
  canvas.addEventListener("dragstart", (event) => event.preventDefault(), { signal });

  canvas.addEventListener(
    "wheel",
    (event) => {
      // A pinch on a trackpad arrives as ctrl + wheel. Unhandled, it would zoom the page.
      if (event.ctrlKey || event.metaKey) {
        event.preventDefault();
        const delta = Math.min(50, Math.max(-50, event.deltaY));
        camera.zoomBy(Math.exp(-delta / 100), { x: event.clientX, y: event.clientY });
        return;
      }
      if (scrollerOf(event.target as Element, canvas)) return;
      event.preventDefault();
      const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : 1;
      camera.panBy(-event.deltaX * unit, -event.deltaY * unit);
    },
    { passive: false, signal },
  );

  window.addEventListener(
    "keydown",
    (event) => {
      const target = event.target as Element;
      const inCanvas = canvas.contains(target);
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
      if ((!inCanvas && target !== document.body) || target.closest(ARROW_CONTROLS)) return;
      if (scrollerOf(target, canvas)) return;

      const step = arrows[event.key];
      if (step) camera.panBy(...step);
      // Character keys act only while focus is in the canvas (WCAG 2.1.4).
      else if (inCanvas && (event.key === "+" || event.key === "=")) camera.zoomBy(1.25);
      else if (inCanvas && event.key === "-") camera.zoomBy(0.8);
      else if (inCanvas && event.key === "0") camera.flyTo("overview");
      else return;
      event.preventDefault();
    },
    { signal },
  );

  world.addEventListener(
    "focusin",
    (event) => {
      const target = event.target as HTMLElement;
      const section = target.closest<HTMLElement>("[data-place]");
      if (!section || section === target || pointers.size > 0) return;
      if (!target.matches(":focus-visible")) return;
      const box = target.getBoundingClientRect();
      const inView =
        box.top >= 0 &&
        box.left >= 0 &&
        box.bottom <= canvas.clientHeight &&
        box.right <= canvas.clientWidth;
      if (!inView) camera.showElement(Number(section.dataset.place), target);
    },
    { signal },
  );

  return () => listeners.abort();
}
