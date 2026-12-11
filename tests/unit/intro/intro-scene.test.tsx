import { readFileSync } from "node:fs";
import { join } from "node:path";

import { render } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { IntroScene } from "@/components/intro/IntroScene";
import { playIntro } from "@/components/intro/intro-timeline";
import { INTRO_BEATS, INTRO_ZOOM } from "@/components/intro/intro-timing";
import { site } from "@/content/site";

const css = readFileSync(join(process.cwd(), "components/intro/IntroSequence.module.css"), "utf8");

describe("IntroScene, the first frame in the server HTML", () => {
  it("renders on the server with the city view and the motto, all hidden from assistive tech", () => {
    const html = renderToStaticMarkup(<IntroScene motto={site.motto} />);
    expect(html).toContain('data-illustration="cabin-window"');
    expect(html).toContain(`transform:scale(${INTRO_ZOOM})`);
    // Both line breaks of the motto; CSS shows one per width.
    expect(html).toContain(">Think Beyond.<");
    expect(html).toContain(">Limits.<");
    expect(html).toMatch(/^<div[^>]*aria-hidden="true"/);
  });

  it("shows the motto from the first frame, so it paints with the page", () => {
    const { container } = render(<IntroScene motto={site.motto} />);
    const mottos = container.querySelectorAll<SVGElement>("[data-intro-motto]");
    expect(mottos).toHaveLength(2);
    for (const motto of mottos) expect(motto.style.opacity).toBe("");
  });

  it("puts the exterior behind the cabin, transparent until the pull-back", () => {
    const { container } = render(<IntroScene motto={site.motto} />);
    const exterior = container.querySelector<HTMLElement>("[data-intro-exterior]");
    const cabin = container.querySelector("[data-intro-cabin]");
    expect(exterior?.style.opacity).toBe("0");
    expect(exterior?.compareDocumentPosition(cabin as Node)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it("lays the apron in the hero floor's colour", () => {
    expect(css).toMatch(/\.ground \{[^}]*background-color: var\(--illo-terminal-floor\)/);
    expect(css).not.toMatch(/--illo-runway\)/);
  });

  it("draws the whole aircraft on a phone, centred about its amber window's anchor", () => {
    expect(css).toMatch(
      /@media \(width < 768px\) \{\s*\.scene \{[^}]*--plane-w: 97vw;[^}]*--plane-left: calc\(50% - var\(--plane-w\) \* 0\.5\);[^}]*--anchor-x: calc\(50% \+ var\(--plane-w\) \* 0\.0825\);/,
    );
  });
});

describe("playIntro, on the Web Animations API", () => {
  interface Call {
    element: Element;
    keyframes: Keyframe[];
    options: KeyframeAnimationOptions;
  }
  const calls: Call[] = [];
  const pause = vi.fn();

  function play(elapsedMs = 0) {
    calls.length = 0;
    Element.prototype.animate = vi.fn(function (
      this: Element,
      keyframes: Keyframe[],
      options: KeyframeAnimationOptions,
    ) {
      calls.push({ element: this, keyframes, options });
      return { currentTime: 0, pause } as unknown as Animation;
    }) as unknown as typeof Element.prototype.animate;
    const { container } = render(<IntroScene motto={site.motto} />);
    const scene = container.firstElementChild as HTMLElement;
    return { scene, timeline: playIntro(scene, elapsedMs) };
  }
  const startOf = (call: Call) => Number(call.options.delay) / 1000;
  const endOf = (call: Call) => startOf(call) + Number(call.options.duration) / 1000;
  const on = (selector: string) => (call: Call) => call.element.matches(selector);

  afterEach(() => {
    Reflect.deleteProperty(Element.prototype, "animate");
  });

  it("animates only transform and opacity", () => {
    play();
    expect(calls.length).toBeGreaterThan(8);
    for (const { keyframes } of calls) {
      for (const frame of keyframes) {
        for (const property of Object.keys(frame)) {
          expect(["transform", "opacity"]).toContain(property);
        }
      }
    }
  });

  it("keeps to the spec's beats: everything has finished moving by 4.6s", () => {
    play();
    for (const call of calls) expect(endOf(call)).toBeLessThanOrEqual(INTRO_BEATS.arrival + 1e-9);
    const zoom = calls.find(
      (call) => on("[data-intro-cabin]")(call) && call.keyframes[0]?.transform === "scale(3.2)",
    );
    expect(zoom && [startOf(zoom), endOf(zoom)]).toEqual([
      INTRO_BEATS.zoomOut,
      INTRO_BEATS.takeoff,
    ]);
  });

  it("fades the cabin wall out before the window shrinks, and the window last", () => {
    play();
    const wall = calls.filter(on("[data-intro-wall]"));
    expect(wall).toHaveLength(1);
    expect(endOf(wall[0] as Call)).toBeLessThanOrEqual(INTRO_BEATS.takeoff);
    const cabinFade = calls.find(
      (call) => on("[data-intro-cabin]")(call) && call.keyframes.at(-1)?.opacity === 0,
    );
    expect(cabinFade && endOf(cabinFade)).toBeCloseTo(INTRO_BEATS.takeoff + 0.8);
  });

  it("joins in progress and holds still when paused", () => {
    const { timeline } = play(2500);
    timeline.pause();
    expect(pause).toHaveBeenCalledTimes(calls.length);
  });
});
