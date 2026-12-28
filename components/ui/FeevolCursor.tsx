"use client";

import { useEffect, useRef } from "react";

import { AgentCursor } from "@/components/ui/AgentCursor";
import { SelectionBox } from "@/components/ui/SelectionBox";
import { cn } from "@/lib/cn";
import { chooseRoam, chooseStop } from "@/lib/feevol";

/** Quiet time before a burst, so nothing chases a scroll or a camera flight. */
const SETTLE_MS = 350;
const GLIDE_MS = 700;
const HOLD_MS = 900;
const FADE_MS = 200;
/** What it sees to when something new comes into view, before it goes on roaming. */
const STOPS_PER_BURST = 2;
/** The pause between stops while roaming. */
const ROAM_MS = 1200;
/** Screen pixels between the visitor's pointer and the cursor at which it fades. */
const NEAR = 70;

const ENTER = "cubic-bezier(0.23, 1, 0.32, 1)";

type FeevolCursorProps = {
  className?: string;
  /** Visits the site's header too. */
  header?: boolean;
};

/**
 * Feevol's own cursor. It roams the `data-feevol` elements in view: it selects each and, the first
 * time, picks it up and puts it down. Those set to "hover" it goes over as a pointer does, and they
 * show their `hover:` styles. It never clicks. It starts at `data-feevol-home`.
 * Decoration only. It works in the coordinates of its positioned parent, which may be scaled.
 */
export function FeevolCursor({ className, header = false }: FeevolCursorProps) {
  const root = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLSpanElement>(null);
  const selection = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const parent = root.current?.parentElement;
    if (!parent || !("IntersectionObserver" in window)) return;
    const pointer = cursor.current!;
    const box = selection.current!;
    const wide = window.matchMedia("(min-width: 1024px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const observed = new WeakSet<Element>();
    const visited = new WeakMap<HTMLElement, number>();
    const inView = new Set<HTMLElement>();
    let current: HTMLElement | undefined;
    let placed = false;
    let working = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let stopped = false;
    let over: HTMLElement | undefined;

    const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

    function measure(element: Element) {
      const origin = parent!.getBoundingClientRect();
      const scale = origin.width / parent!.offsetWidth || 1;
      const rect = element.getBoundingClientRect();
      return { origin, scale, rect };
    }

    function moveTo(element: Element, across: number, down: number) {
      const { origin, scale, rect } = measure(element);
      // Room for the name, so it is not cut off at the right edge. A link there has to be reached.
      const room = over ? 0 : pointer.offsetWidth * scale + 8;
      const x = Math.min(rect.left + rect.width * across, window.innerWidth - room);
      const y = rect.top + rect.height * down;
      pointer.style.transform = `translate(${(x - origin.left) / scale}px, ${(y - origin.top) / scale}px)`;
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

    async function visit(stop: HTMLElement) {
      const isNew = !visited.has(stop);
      // Beside what has text or controls right under it. "lg:beside" is for what fills a small screen.
      const where = stop.dataset.feevol;
      const beside = where === "beside" || (where === "lg:beside" && wide.matches);
      const hovers = where === "hover";
      const [across, down] = hovers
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
        if (stopped) return;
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
        moveTo(stop, across, down);
        await wait(GLIDE_MS);
      }
      placed = true;
      if (stopped || !stop.isConnected) return;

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
      while (!stopped && performance.now() < until && isShown(stop)) await wait(100);
      box.style.opacity = "0";
    }

    async function burst(roaming = false) {
      if (working) return;
      working = true;
      pointer.removeAttribute("data-resting");
      for (let count = 0; count < (roaming ? 1 : STOPS_PER_BURST) && !stopped; count++) {
        const shown = [...inView].filter(isShown).map(describe);
        const next = roaming ? chooseRoam(shown, current) : chooseStop(shown, current);
        if (!next) break;
        await visit(next);
      }
      working = false;
      pointer.setAttribute("data-resting", "");
      if (!stopped) roamLater();
    }

    function roamLater() {
      clearTimeout(timer);
      timer = setTimeout(() => {
        // Nobody is looking, the visitor is typing, or they asked for less motion.
        const typing = document.activeElement?.matches("input, textarea");
        if (document.hidden || typing || reduced.matches) roamLater();
        else void burst(true);
      }, ROAM_MS);
    }

    function describe(element: HTMLElement) {
      const rect = element.getBoundingClientRect();
      const tip = pointer.getBoundingClientRect();
      return {
        element,
        visited: visited.has(element),
        lastVisit: visited.get(element) ?? 0,
        away: Math.hypot(
          rect.left + rect.width / 2 - tip.left,
          rect.top + rect.height / 2 - tip.top,
        ),
        distance: Math.hypot(
          rect.left + rect.width / 2 - window.innerWidth / 2,
          rect.top + rect.height / 2 - window.innerHeight / 2,
        ),
      };
    }

    function settle() {
      clearTimeout(timer);
      timer = setTimeout(() => (working ? settle() : void burst()), SETTLE_MS);
    }

    const views = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) inView.add(target as HTMLElement);
          else inView.delete(target as HTMLElement);
        }
        settle();
      },
      { threshold: 0.6 },
    );

    function findStops() {
      const stops = [...parent!.querySelectorAll("[data-feevol]")];
      if (header) stops.push(...document.querySelectorAll("header [data-feevol]"));
      for (const stop of stops) {
        if (observed.has(stop)) continue;
        observed.add(stop);
        views.observe(stop);
      }
    }

    // Chapters are built, and answers swapped, long after this has started.
    const changes = new MutationObserver(() => {
      findStops();
      settle();
    });

    function giveWay(event: PointerEvent) {
      if (event.pointerType !== "mouse" || !placed) return;
      const rect = pointer.getBoundingClientRect();
      const dx = Math.max(rect.left - event.clientX, 0, event.clientX - rect.right);
      const dy = Math.max(rect.top - event.clientY, 0, event.clientY - rect.bottom);
      pointer.toggleAttribute("data-near", Math.hypot(dx, dy) < NEAR);
    }

    findStops();
    changes.observe(parent, { childList: true, subtree: true });
    window.addEventListener("pointermove", giveWay, { passive: true });
    return () => {
      stopped = true;
      over?.removeAttribute("data-feevol-over");
      clearTimeout(timer);
      views.disconnect();
      changes.disconnect();
      window.removeEventListener("pointermove", giveWay);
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
        className="group/feevol absolute top-0 left-0 block w-max opacity-0 [transition:transform_700ms_var(--ease-move),opacity_200ms_var(--ease-enter)]"
      >
        <AgentCursor
          role="feevol"
          className="transition-opacity group-data-near/feevol:opacity-20 [&_[data-name]]:transition-opacity max-lg:group-data-resting/feevol:[&_[data-name]]:opacity-0"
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
  const layers = document.elementsFromPoint(left + width / 2, top + height / 2);
  if (layers[0]?.closest("[data-canvas-ui], dialog")) return false;
  // A photo's own button may lie over it, but not another stop.
  return (
    layers.find((layer) => layer.closest("[data-feevol]"))?.closest("[data-feevol]") === element
  );
}
