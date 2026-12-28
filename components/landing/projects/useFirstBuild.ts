import { type RefObject, useEffect } from "react";

import { clearFirstPaint, isFirstPaint } from "@/components/landing/ask/firstPaint";

const ENTER = "cubic-bezier(0.23, 1, 0.32, 1)";
const MOVE = "cubic-bezier(0.77, 0, 0.175, 1)";

type Frame = { opacity?: number; transform?: string };

/** The agents place the pieces, in about 1.5 seconds. */
function play(root: HTMLElement, centre: number): Animation[] {
  const all = (selector: string) => [...root.querySelectorAll<HTMLElement>(selector)];
  const animations: Animation[] = [];
  function add(
    element: HTMLElement,
    frames: Frame[],
    delay: number,
    duration: number,
    easing = ENTER,
  ) {
    animations.push(element.animate(frames, { delay, duration, easing, fill: "both" }));
  }
  const fadeIn: Frame[] = [{ opacity: 0 }, { opacity: 1 }];
  const fadeOut: Frame[] = [{ opacity: 1 }, { opacity: 0 }];

  all("[data-piece=slide]").forEach((slide, index) => {
    if (index === centre) {
      add(
        slide,
        [{ transform: "translate(-3%, 3%) rotate(-5deg) scale(0.84)" }, { transform: "none" }],
        350,
        600,
        MOVE,
      );
      add(slide, fadeIn, 100, 200);
      return;
    }
    const side = index < centre ? -1 : 1;
    const delay = side < 0 ? 800 : 950;
    add(slide, [{ transform: `translateX(${side * 48}px)` }, { transform: "none" }], delay, 350);
    add(slide, fadeIn, delay, 250);
  });

  for (const cursor of all("[data-part=designer]")) {
    add(cursor, fadeIn, 100, 200);
    add(
      cursor,
      [{ transform: "translate(-3.5rem, -2.5rem)" }, { transform: "none" }],
      350,
      600,
      MOVE,
    );
  }
  for (const cursor of all("[data-part=writer]")) {
    add(cursor, fadeIn, 300, 200);
    add(cursor, [{ transform: "translateX(-4rem)" }, { transform: "none" }], 450, 500, MOVE);
    add(cursor, fadeOut, 1300, 200);
  }
  all("[data-part=letter]").forEach((letter, index) => add(letter, fadeIn, 500 + index * 80, 1));
  for (const outline of all("[data-part=outline]")) add(outline, fadeOut, 1050, 250);
  for (const piece of all("[data-piece=caption], [data-piece=controls]"))
    add(piece, fadeIn, 1050, 250);
  for (const piece of all("[data-piece=frame]")) add(piece, fadeIn, 1300, 200);
  return animations;
}

/** Plays the build the first time Projects scrolls into view, if the page opened on it. */
export function useFirstBuild(root: RefObject<HTMLElement | null>, centre: number) {
  useEffect(() => {
    const element = root.current;
    if (!element || !isFirstPaint()) return;
    let animations: Animation[] = [];

    function stop() {
      observer.disconnect();
      element?.removeEventListener("focusin", finish);
      element?.removeEventListener("pointerdown", finish);
      for (const animation of animations) animation.cancel();
    }
    // Reaching for something in here means the visitor should not have to wait for it.
    function finish() {
      stop();
      clearFirstPaint();
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        if (!isFirstPaint()) return; // Another answer came first.
        animations = play(element, centre);
        // Cancelling rejects, and whoever cancels cleans up.
        Promise.all(animations.map(({ finished }) => finished)).then(finish, () => {});
      },
      { threshold: 0.3 },
    );
    observer.observe(element);
    element.addEventListener("focusin", finish);
    element.addEventListener("pointerdown", finish);
    return stop;
  }, [root, centre]);
}
