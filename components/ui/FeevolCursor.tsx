"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

import { AgentCursor } from "@/components/ui/AgentCursor";
import { SelectionBox } from "@/components/ui/SelectionBox";
import { cn } from "@/lib/cn";
import { type FeevolCall, FEEVOL_CALL, chooseRoam, glideTime } from "@/lib/feevol";

const HOLD_MS = 2000;
/** How long it stays when it has something to say. */
const SPEAK_MS = 5000;
/** Called, it hurries: the visitor is already there. */
const CALLED_MS = 1400;
const FADE_MS = 200;
const START_MS = 600;
/** Scrolled further than this, the header no longer belongs to the top of the page. */
const HEADER_LEFT = 80;
/** The rest between one stop and the next. */
const REST_MS = 2500;
/** Screen pixels between the visitor's pointer and the cursor at which it fades. */
const NEAR = 70;

const ENTER = "cubic-bezier(0.23, 1, 0.32, 1)";

type FeevolCursorProps = {
  className?: string;
  /** Visits the site's header too. */
  header?: boolean;
};

/**
 * Feevol's own cursor. It strolls round the `data-feevol` elements of the page at its own pace, and
 * does not follow the visitor's scrolling or panning. It selects each and, the first time, picks it
 * up and puts it down. Those set to "hover" it goes over as a pointer does, and they
 * show their `hover:` styles. It never clicks. It starts at `data-feevol-home`.
 * Called with `callFeevol` it goes there at once, says its words and then carries on.
 * Decoration only. It works in the coordinates of its positioned parent, which may be scaled.
 */
export function FeevolCursor({ className, header = false }: FeevolCursorProps) {
  const root = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLSpanElement>(null);
  const selection = useRef<HTMLSpanElement>(null);
  const [words, setWords] = useState<string>();

  useEffect(() => {
    const parent = root.current?.parentElement;
    // Decoration, so a browser too old to say what is visible goes without.
    if (!parent || !("checkVisibility" in parent)) return;
    const pointer = cursor.current!;
    const box = selection.current!;
    const wide = window.matchMedia("(min-width: 1024px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const visited = new WeakMap<HTMLElement, number>();
    let current: HTMLElement | undefined;
    let placed = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let stopped = false;
    let over: HTMLElement | undefined;

    let roaming = false;
    let call: FeevolCall | undefined;
    let wake: (() => void) | undefined;

    /** Ends early when it is called away. */
    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const done = setTimeout(resolve, ms);
        wake = () => {
          clearTimeout(done);
          resolve();
        };
      });

    function measure(element: Element) {
      const origin = parent!.getBoundingClientRect();
      const scale = origin.width / parent!.offsetWidth || 1;
      const rect = element.getBoundingClientRect();
      return { origin, scale, rect };
    }

    function moveTo(element: Element, across: number, down: number, longest = Infinity) {
      const { origin, scale, rect } = measure(element);
      // Room for the name, so it is not cut off at the right edge. A link there has to be reached.
      const room = over ? 0 : pointer.offsetWidth * scale + 8;
      let x = rect.left + rect.width * across;
      if (rect.left >= 0 && rect.right <= window.innerWidth)
        x = Math.min(x, window.innerWidth - room);
      const y = rect.top + rect.height * down;
      const tip = pointer.getBoundingClientRect();
      const time = Math.min(glideTime(Math.hypot(x - tip.left, y - tip.top)), longest);
      pointer.style.transitionDuration = `${time}ms, ${FADE_MS}ms`;
      pointer.style.transform = `translate(${(x - origin.left) / scale}px, ${(y - origin.top) / scale}px)`;
      return time;
    }

    function select(element: Element) {
      const { origin, scale, rect } = measure(element);
      const pad = 6;
      Object.assign(box.style, {
        left: `${(rect.left - origin.left) / scale - pad}px`,
        top: `${(rect.top - origin.top) / scale - pad}px`,
        width: `${rect.width / scale + pad * 2}px`,
        height: `${rect.height / scale + pad * 2}px`,
        opacity: "1",
      });
    }

    async function visit(stop: HTMLElement, called = false) {
      const isNew = !visited.has(stop);
      // Beside what has text or controls right under it. "lg:beside" is for what fills a small screen.
      const where = stop.dataset.feevol;
      const beside = where === "beside" || (where === "lg:beside" && wide.matches);
      const hovers = where === "hover" && !called;
      const [across, down] = called
        ? [0.35, 0.94]
        : hovers
          ? [0.5, 0.65]
          : beside
            ? [1.03, where === "beside" ? 0.3 : -0.15]
            : [0.9, 0.85];
      over?.removeAttribute("data-feevol-over");
      over = hovers ? stop : undefined;
      root.current?.toggleAttribute("data-high", Boolean(stop.closest("header")));
      visited.set(stop, performance.now());
      current = stop;
      box.style.opacity = "0";

      if (reduced.matches) {
        pointer.style.opacity = "0";
        await wait(placed ? FADE_MS : 0);
        if (stopped || call) return;
        moveTo(stop, across, down);
        pointer.style.opacity = "1";
        await wait(FADE_MS);
      } else {
        if (!placed) {
          const home = parent!.querySelector("[data-feevol-home]");
          pointer.style.transition = "none";
          if (home && inViewport(home)) moveTo(home, 0.5, 0.5);
          else moveTo(stop, 1.1, 1.6);
          void pointer.offsetWidth; // Commits the start, so the glide has somewhere to come from.
          pointer.style.transition = "";
        }
        pointer.style.opacity = "1";
        await wait(moveTo(stop, across, down, called ? CALLED_MS : undefined));
      }
      placed = true;
      if (stopped || call || !stop.isConnected) return;
      if (called) return wait(SPEAK_MS);

      if (hovers) {
        // It stays over it until it leaves, as a resting pointer does.
        stop.setAttribute("data-feevol-over", "");
        return wait(HOLD_MS);
      }
      select(stop);
      if (!reduced.matches) {
        pointer.firstElementChild?.animate([{ scale: 1 }, { scale: 0.86 }, { scale: 1 }], {
          duration: 220,
          easing: ENTER,
        });
        if (isNew) {
          stop.animate([{ translate: "0 0" }, { translate: "0 -8px" }, { translate: "0 0" }], {
            duration: 480,
            easing: "ease-in-out",
            composite: "add",
          });
        }
      }
      // Lets go early when the visitor swaps what it holds, so the frame is never around nothing.
      const until = performance.now() + HOLD_MS;
      while (!stopped && !call && performance.now() < until && isShown(stop)) await wait(100);
      box.style.opacity = "0";
    }

    async function roam() {
      roaming = true;
      while (call && !stopped) {
        const { element, words } = call;
        call = undefined;
        // Rendered first, since its size decides how close to the edge it can go.
        flushSync(() => setWords(words));
        pointer.removeAttribute("data-resting");
        await visit(element, true);
        if (!stopped) setWords(undefined);
        pointer.setAttribute("data-resting", "");
      }
      // Nobody is looking, the visitor is typing, or they asked for less motion.
      const typing = document.activeElement?.matches("input, textarea");
      if (!document.hidden && !(placed && (typing || reduced.matches))) {
        const stops = findStops();
        // It appears where it can be seen. From there it goes its own way.
        const next = chooseRoam((placed ? stops : stops.filter(inViewport)).map(describe), current);
        if (next) {
          pointer.removeAttribute("data-resting");
          await visit(next);
          pointer.setAttribute("data-resting", "");
        }
      }
      roaming = false;
      if (!stopped) timer = setTimeout(() => void roam(), call ? 0 : REST_MS);
    }

    function answer(event: Event) {
      call = (event as CustomEvent<FeevolCall>).detail;
      if (roaming) return wake?.();
      clearTimeout(timer);
      void roam();
    }

    // Looked up each time: chapters are built, and answers swapped, long after this has started.
    function findStops() {
      const stops = [...parent!.querySelectorAll<HTMLElement>("[data-feevol]")];
      // The header stays with the visitor, so it is only part of the page at the top.
      if (header && window.scrollY < HEADER_LEFT) {
        stops.push(...document.querySelectorAll<HTMLElement>("header [data-feevol]"));
      }
      return stops.filter((stop) => isShown(stop) && !isScrolledAway(stop, parent!));
    }

    function describe(element: HTMLElement) {
      const rect = element.getBoundingClientRect();
      const tip = pointer.getBoundingClientRect();
      return {
        element,
        lastVisit: visited.get(element) ?? 0,
        away: Math.hypot(
          rect.left + rect.width / 2 - tip.left,
          rect.top + rect.height / 2 - tip.top,
        ),
      };
    }

    function giveWay(event: PointerEvent) {
      if (event.pointerType !== "mouse" || !placed) return;
      const rect = pointer.getBoundingClientRect();
      const dx = Math.max(rect.left - event.clientX, 0, event.clientX - rect.right);
      const dy = Math.max(rect.top - event.clientY, 0, event.clientY - rect.bottom);
      pointer.toggleAttribute("data-near", Math.hypot(dx, dy) < NEAR);
    }

    timer = setTimeout(() => void roam(), START_MS);
    window.addEventListener("pointermove", giveWay, { passive: true });
    window.addEventListener(FEEVOL_CALL, answer);
    return () => {
      stopped = true;
      over?.removeAttribute("data-feevol-over");
      clearTimeout(timer);
      window.removeEventListener("pointermove", giveWay);
      window.removeEventListener(FEEVOL_CALL, answer);
    };
  }, [header]);

  return (
    <div
      ref={root}
      aria-hidden
      data-feevol-cursor
      className={cn(
        "pointer-events-none absolute top-0 left-0 z-10 size-0 data-high:z-40",
        className,
      )}
    >
      <span
        ref={selection}
        className="absolute block opacity-0 transition-opacity duration-150 motion-reduce:duration-200"
      >
        <SelectionBox className="size-full" />
      </span>
      <span
        ref={cursor}
        className="group/feevol absolute top-0 left-0 block w-max opacity-0 [transition:transform_1400ms_cubic-bezier(0.65,0,0.35,1),opacity_200ms_var(--ease-enter)]"
      >
        <AgentCursor
          role="feevol"
          label={words}
          className={cn(
            "transition-opacity",
            words
              ? "[&_[data-name]]:max-w-64 [&_[data-name]]:whitespace-normal"
              : "group-data-near/feevol:opacity-20 [&_[data-name]]:transition-opacity max-lg:group-data-resting/feevol:[&_[data-name]]:opacity-0",
          )}
        />
      </span>
    </div>
  );
}

function inViewport(element: Element) {
  const { top, bottom, left, right } = element.getBoundingClientRect();
  return bottom > 0 && right > 0 && top < window.innerHeight && left < window.innerWidth;
}

/** False for parts of an unbuilt chapter, photos in a folder and photos under others in a pile. */
function isShown(element: HTMLElement) {
  if (!element.isConnected || element.closest("[data-folder]")) return false;
  if (!element.checkVisibility({ visibilityProperty: true, opacityProperty: true })) return false;
  const { left, top, width, height } = element.getBoundingClientRect();
  const x = left + width / 2;
  const y = top + height / 2;
  // What lies over it can only be told on the screen.
  if (x < 0 || y < 0 || x > window.innerWidth || y > window.innerHeight) return true;
  const layers = document.elementsFromPoint(x, y);
  if (layers[0]?.closest("[data-canvas-ui], dialog")) return false;
  // A photo's own button may lie over it, but not another stop.
  return (
    layers.find((layer) => layer.closest("[data-feevol]"))?.closest("[data-feevol]") === element
  );
}

/** True for what a scroller inside the page hides, such as the other slides of the carousel. */
function isScrolledAway(element: HTMLElement, page: Element) {
  const { left, top, width, height } = element.getBoundingClientRect();
  const x = left + width / 2;
  const y = top + height / 2;
  for (let box = element.parentElement; box && box !== page; box = box.parentElement) {
    if (getComputedStyle(box).overflow === "visible") continue;
    const edge = box.getBoundingClientRect();
    if (x < edge.left || x > edge.right || y < edge.top || y > edge.bottom) return true;
  }
  return false;
}
