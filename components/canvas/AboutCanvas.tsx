"use client";

import {
  type MouseEvent,
  useCallback,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { AboutLanding } from "@/components/canvas/AboutLanding";
import { CanvasControl } from "@/components/canvas/CanvasControl";
import { ChapterFrame } from "@/components/canvas/ChapterFrame";
import { Wires } from "@/components/canvas/Wires";
import { isBuilt, markBuilt, useBuilt } from "@/components/canvas/buildState";
import styles from "@/components/canvas/canvas.module.css";
import {
  type CameraControl,
  type Position,
  controlCamera,
} from "@/components/canvas/controlCamera";
import { watchGestures } from "@/components/canvas/gestures";
import { CANVAS_MEDIA } from "@/components/canvas/media";
import { type Piece, measurePieces } from "@/components/canvas/pieces";
import { placeOf, stops } from "@/components/canvas/stops";
import { FeevolCursor } from "@/components/ui/FeevolCursor";
import { type ChapterId, chapters } from "@/content/chapters";
import { cn } from "@/lib/cn";
import { useMediaQuery, useReducedMotion } from "@/lib/media";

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
  const [position, setPosition] = useState<Position>({ place: 0, overview: false });

  const viewport = useRef<HTMLElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const dots = useRef<HTMLDivElement>(null);
  const camera = useRef<CameraControl>(null);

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

  useLayoutEffect(() => {
    if (!canvas) return scrollToPlace();
    const control = controlCamera(viewport.current!, world.current!, dots.current!, setPosition);
    const stopGestures = watchGestures(viewport.current!, world.current!, control);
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
      onClick={onClick}
      className={cn("outline-none", styles.viewport)}
    >
      <div ref={dots} aria-hidden className={cn("pointer-events-none dot-grid", styles.dots)} />
      <div ref={world} className={cn("relative", styles.world)}>
        {canvas && <Wires built={built} />}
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
        <FeevolCursor className={canvas ? "text-[1.5rem]" : "text-sm sm:text-base"} />
      </div>
      {canvas && (
        <CanvasControl
          position={position}
          onGo={(place) => {
            setHash(place, "replace");
            camera.current?.flyTo(place);
          }}
          onOverview={() => camera.current?.flyTo("overview")}
        />
      )}
    </main>
  );
}
