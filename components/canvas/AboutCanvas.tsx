"use client";

import {
  type MouseEvent,
  useCallback,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { AboutLanding } from "@/components/canvas/AboutLanding";
import { ChapterFrame } from "@/components/canvas/ChapterFrame";
import { Minimap } from "@/components/canvas/Minimap";
import { Toolbar } from "@/components/canvas/Toolbar";
import { WireDrag } from "@/components/canvas/WireDrag";
import { Wires } from "@/components/canvas/Wires";
import { clearBuilt, isBuilt, markBuilt, useBuilt } from "@/components/canvas/buildState";
import styles from "@/components/canvas/canvas.module.css";
import {
  type CameraControl,
  type Position,
  controlCamera,
} from "@/components/canvas/controlCamera";
import type { Camera, Size } from "@/components/canvas/camera";
import { type Tool, watchGestures } from "@/components/canvas/gestures";
import { CANVAS_MEDIA } from "@/components/canvas/media";
import { type Piece, measurePieces } from "@/components/canvas/pieces";
import { placeOf, stops } from "@/components/canvas/stops";
import { FeevolCursor } from "@/components/ui/FeevolCursor";
import { type ChapterId, WORLD, chapters } from "@/content/chapters";
import { cn } from "@/lib/cn";
import { useMediaQuery, useReducedMotion } from "@/lib/media";

/** At each stop of the tour: the flight, the build, and time to look. */
const TOUR_STOP_MS = 6500;
/** Rewatching starts with a look at the empty canvas. The flight there takes part of it. */
const BLANK_MS = 2400;
const REVEAL_GAP_MS = 180;

type Scenes = Partial<Record<ChapterId, Piece[]>>;

function setHash(place: number, how: "push" | "replace") {
  const url = `${location.pathname}${location.search}${stops[place]!.hash}`;
  if (how === "push") history.pushState(null, "", url);
  else history.replaceState(null, "", url);
}

/**
 * The /about page. The server renders the stacked layout with every chapter readable; on a wide
 * screen the same elements become a canvas as soon as React is running.
 */
export function AboutCanvas() {
  const canvas = useMediaQuery(CANVAS_MEDIA);
  const reducedMotion = useReducedMotion();
  const built = useBuilt();
  const [scenes, setScenes] = useState<Scenes>({});
  /** Chapters just built, whose arrow is being pulled to them. */
  const [wiring, setWiring] = useState<readonly ChapterId[]>([]);
  const [position, setPosition] = useState<Position>({ place: 0, overview: false });

  const [tool, setTool] = useState<Tool>("pointer");
  /** The place the tour is at, while there is one. At 0 it shows the empty canvas from above. */
  const [tour, setTour] = useState<number>();

  const viewport = useRef<HTMLElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const dots = useRef<HTMLDivElement>(null);
  const camera = useRef<CameraControl>(null);
  const percent = useRef<HTMLSpanElement>(null);
  const frame = useRef<HTMLSpanElement>(null);
  const reveals = useRef<ReturnType<typeof setTimeout>[]>([]);

  /** Sends the agents to a chapter that is not built yet. */
  function build(place: number) {
    const chapter = chapters[place - 1];
    if (!chapter || isBuilt(chapter.id)) return;
    if (reducedMotion) return markBuilt(chapter.id);
    const content = document.querySelector(`#${chapter.slug} [data-content]`);
    if (!content) return;
    const pieces = measurePieces(content);
    setScenes((current) => (current[chapter.id] ? current : { ...current, [chapter.id]: pieces }));
  }

  const finishBuild = useCallback((id: ChapterId) => {
    markBuilt(id);
    setScenes((current) => ({ ...current, [id]: undefined }));
    setWiring((current) => [...current, id]);
  }, []);

  /** Flies to a place and opens it. Keyboard focus goes along. */
  function open(place: number) {
    camera.current?.flyTo(place, () => build(place));
    viewport.current
      ?.querySelector<HTMLElement>(`[data-place="${place}"]`)
      ?.focus({ preventScroll: true });
  }

  const openHash = useEffectEvent(() => {
    const place = placeOf(location.hash);
    if (place !== undefined) open(place);
  });

  const startAtHash = useEffectEvent(() => {
    const place = placeOf(location.hash) ?? 0;
    camera.current?.jumpTo(place);
    return requestAnimationFrame(() => build(place));
  });

  /** The window became too small for the canvas: go on reading at the same chapter. */
  const scrollToPlace = useEffectEvent(() => {
    const chapter = chapters[position.place - 1];
    if (chapter) document.getElementById(chapter.slug)?.scrollIntoView();
  });

  function showCamera({ x, y, scale }: Camera, size: Size) {
    if (percent.current) percent.current.textContent = `${Math.round(scale * 100)}%`;
    if (frame.current) {
      Object.assign(frame.current.style, {
        left: `${(-x / scale / WORLD.width) * 100}%`,
        top: `${(-y / scale / WORLD.height) * 100}%`,
        width: `${(size.width / scale / WORLD.width) * 100}%`,
        height: `${(size.height / scale / WORLD.height) * 100}%`,
      });
    }
  }

  const currentTool = useEffectEvent(() => tool);

  const visit = useEffectEvent((place: number) => {
    setHash(place, "replace");
    if (place === 0) camera.current?.flyTo("overview");
    else camera.current?.flyTo(place, () => build(place));
  });

  useEffect(() => {
    if (tour === undefined || !canvas) return;
    visit(tour);
    const timer = setTimeout(
      () => {
        if (tour + 1 < stops.length) return setTour(tour + 1);
        setTour(undefined);
        camera.current?.flyTo("overview");
      },
      tour === 0 ? BLANK_MS : TOUR_STOP_MS,
    );
    // Whoever reaches for the canvas has taken over. The toolbar's own button stops it by itself.
    function takeOver(event: Event) {
      if ((event.target as Element).closest?.("[data-canvas-ui]")) return;
      setTour(undefined);
    }
    const events = ["pointerdown", "wheel", "keydown"] as const;
    events.forEach((type) => window.addEventListener(type, takeOver, { passive: true }));
    return () => {
      clearTimeout(timer);
      events.forEach((type) => window.removeEventListener(type, takeOver));
    };
  }, [tour, canvas]);

  /** All the agents at once, seen from above. */
  function revealAll() {
    setTour(undefined);
    camera.current?.flyTo("overview", () => {
      reveals.current = chapters.map((_, index) =>
        setTimeout(() => build(index + 1), index * REVEAL_GAP_MS),
      );
    });
  }

  function takeApart() {
    reveals.current.forEach(clearTimeout);
    setScenes({});
    setWiring([]);
    clearBuilt();
  }

  function startOver() {
    setTour(undefined);
    takeApart();
    setHash(0, "replace");
    camera.current?.flyTo(0);
  }

  function goTo(place: number) {
    setTour(undefined);
    setHash(place, "replace");
    open(place);
  }

  useLayoutEffect(() => {
    if (!canvas) return scrollToPlace();
    const control = controlCamera(
      viewport.current!,
      world.current!,
      dots.current!,
      setPosition,
      showCamera,
    );
    const stopGestures = watchGestures(viewport.current!, world.current!, control, () =>
      currentTool(),
    );
    camera.current = control;
    const start = startAtHash();
    window.addEventListener("hashchange", openHash);
    return () => {
      window.removeEventListener("hashchange", openHash);
      cancelAnimationFrame(start);
      stopGestures();
      control.destroy();
      camera.current = null;
    };
  }, [canvas]);

  function onClick(event: MouseEvent) {
    // A folder prevents its first tap, which only opens it.
    if (!canvas || event.defaultPrevented) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = event.target as Element;
    if (target.closest("[data-canvas-ui]")) return;

    const link = target.closest<HTMLAnchorElement>("a[href^='#']");
    const linked = link && placeOf(link.hash);
    if (linked != null) {
      event.preventDefault();
      setHash(linked, "push");
      open(linked);
      return;
    }

    const section = target.closest<HTMLElement>("[data-place]");
    if (section && (position.overview || target.closest("[data-build]"))) {
      const place = Number(section.dataset.place);
      setHash(place, "replace");
      open(place);
    }
  }

  return (
    <main
      ref={viewport}
      id="content"
      tabIndex={-1}
      data-canvas={canvas || undefined}
      data-tool={tool}
      onClick={onClick}
      className={cn("outline-none", styles.viewport)}
    >
      <div ref={dots} aria-hidden className={cn("pointer-events-none dot-grid", styles.dots)} />
      <div ref={world} className={cn("relative", styles.world)}>
        {canvas && <Wires built={built} dragged={wiring} />}
        <AboutLanding />
        {chapters.map((chapter, index) => (
          <ChapterFrame
            key={chapter.id}
            chapter={chapter}
            place={index + 1}
            canvas={canvas}
            built={built.has(chapter.id)}
            pieces={scenes[chapter.id]}
            onBuilt={finishBuild}
          />
        ))}
        {canvas &&
          wiring.map((id) => (
            <WireDrag
              key={id}
              index={chapters.findIndex((chapter) => chapter.id === id)}
              onDone={() => setWiring((current) => current.filter((other) => other !== id))}
            />
          ))}
        <FeevolCursor
          className={cn(
            "transition-opacity",
            canvas ? "text-[1.5rem]" : "text-sm sm:text-base",
            // While the others drag, a cursor that only passes by is in the way.
            (wiring.length > 0 || Object.values(scenes).some(Boolean)) && "opacity-0",
          )}
        />
      </div>
      {canvas && (
        <>
          <span
            aria-hidden
            className="pointer-events-none fixed inset-x-0 bottom-0 z-10 h-24 bg-linear-to-t from-bg from-20% via-bg/70 via-60% to-bg/0"
          />
          <Toolbar
            position={position}
            built={built}
            tool={tool}
            touring={tour !== undefined}
            percent={percent}
            onTool={setTool}
            onGo={goTo}
            onTour={() => setTour(tour === undefined ? 1 : undefined)}
            onRewatch={() => {
              takeApart();
              setTour(0);
            }}
            onRevealAll={revealAll}
            onStartOver={startOver}
            onZoom={(factor) => {
              setTour(undefined);
              camera.current?.stepZoom(factor);
            }}
            onFit={() => {
              setTour(undefined);
              camera.current?.flyTo("overview");
            }}
          />
          <Minimap built={built} frame={frame} onGo={goTo} />
        </>
      )}
    </main>
  );
}
