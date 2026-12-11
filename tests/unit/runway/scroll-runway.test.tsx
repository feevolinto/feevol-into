import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ScrollRunway } from "@/components/runway/ScrollRunway";

let pathname = "/";
vi.mock("next/navigation", () => ({ usePathname: () => pathname }));

const VIEW = 900;
const PAGE = 6000;

interface FakeSection {
  id: string;
  label: string;
  top: number;
  height: number;
}

const HOME: FakeSection[] = [
  { id: "home", label: "DEPARTURE / Home", top: 0, height: 900 },
  { id: "work", label: "FLIGHT LOG / Work", top: 900, height: 1650 },
  { id: "horizon", label: "HORIZON / What's next", top: 2550, height: 3450 },
];

/** Builds <main> with sections that report a position, as a laid-out page would. */
function buildPage(sections: FakeSection[]) {
  document.querySelector("main")?.remove();
  const main = document.createElement("main");
  for (const { id, label, top, height } of sections) {
    const section = document.createElement("section");
    section.id = id;
    section.dataset.runwayLabel = label;
    section.setAttribute("aria-labelledby", `${id}-heading`);
    section.getBoundingClientRect = () =>
      ({ top: top - window.scrollY, height, bottom: top - window.scrollY + height }) as DOMRect;
    section.scrollIntoView = vi.fn();
    const heading = document.createElement("h2");
    heading.id = `${id}-heading`;
    heading.tabIndex = -1;
    heading.textContent = label;
    section.append(heading);
    main.append(section);
  }
  document.body.append(main);
}

function scrollTo(y: number) {
  Object.defineProperty(window, "scrollY", { configurable: true, value: y });
  act(() => {
    window.dispatchEvent(new Event("scroll"));
    vi.advanceTimersByTime(20); // the animation frame
  });
}

function stubReducedMotion(matches: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({ matches, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
  );
}

function renderRunway() {
  const view = render(<ScrollRunway label="Sections" />);
  act(() => {
    vi.advanceTimersByTime(20);
  });
  const root = view.container.querySelector<HTMLElement>('[data-runway="desktop"]');
  const plane = view.container.querySelector<HTMLElement>("[data-runway-plane]");
  if (!root || !plane) throw new Error("runway not rendered");
  // jsdom has no layout: give the fixed strip the viewport's height.
  Object.defineProperty(root, "clientHeight", { configurable: true, value: VIEW });
  return { ...view, root, plane };
}

/** The track is the strip's height less its 96px and 40px insets. */
const TRACK = VIEW - 96 - 40;
const offsetOf = (plane: HTMLElement) =>
  Number(/translateY\(([-\d.]+)px\)/.exec(plane.style.transform)?.[1]);
const tiltOf = (plane: HTMLElement) =>
  Number(/rotate\(([-\d.]+)deg\)/.exec(plane.style.transform)?.[1]);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "setTimeout"] });
  pathname = "/";
  Object.defineProperty(window, "innerHeight", { configurable: true, value: VIEW });
  Object.defineProperty(window, "scrollY", { configurable: true, value: 0 });
  Object.defineProperty(document.documentElement, "scrollHeight", {
    configurable: true,
    value: PAGE,
  });
  buildPage(HOME);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.querySelector("main")?.remove();
});

describe("ScrollRunway", () => {
  it("renders one marker button per section on the page, named by its dual label", () => {
    renderRunway();
    const nav = screen.getByRole("navigation", { name: "Sections" });
    const buttons = screen.getAllByRole("button");
    expect(buttons.map((button) => button.textContent)).toEqual(HOME.map((s) => s.label));
    for (const button of buttons) expect(nav).toContainElement(button);
  });

  it("places each marker at the progress where its section reaches the top", () => {
    const { container } = renderRunway();
    const tops = Array.from(
      container.querySelectorAll<HTMLElement>("nav li"),
      (item) => item.style.top,
    );
    expect(tops).toEqual(["0%", `${(900 / 5100) * 100}%`, "50%"]);
  });

  it("reads whatever sections the page has: a case study with four of its own", () => {
    buildPage([
      { id: "mission", label: "MISSION / The problem", top: 400, height: 800 },
      { id: "blueprint", label: "BLUEPRINT / The design", top: 1200, height: 800 },
      { id: "engine", label: "ENGINE / The build", top: 2000, height: 800 },
      { id: "landing", label: "LANDING / The outcome", top: 2800, height: 3200 },
    ]);
    renderRunway();
    expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual([
      "MISSION / The problem",
      "BLUEPRINT / The design",
      "ENGINE / The build",
      "LANDING / The outcome",
    ]);
  });

  it("reads the sections again when the route changes", () => {
    const { rerender } = renderRunway();
    buildPage([{ id: "mission", label: "MISSION / The problem", top: 400, height: 5600 }]);
    pathname = "/work/frizko";
    rerender(<ScrollRunway label="Sections" />);
    act(() => {
      vi.advanceTimersByTime(20);
    });
    expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual([
      "MISSION / The problem",
    ]);
  });

  it("renders no navigation on a page without sections", () => {
    buildPage([]);
    renderRunway();
    expect(screen.queryByRole("navigation")).toBeNull();
  });

  it("marks the section crossing the middle of the viewport, and only that one", () => {
    renderRunway();
    const current = () =>
      screen.getAllByRole("button").map((button) => button.getAttribute("aria-current"));
    expect(current()).toEqual(["true", null, null]);
    scrollTo(1000);
    expect(current()).toEqual([null, "true", null]);
    scrollTo(4000);
    expect(current()).toEqual([null, null, "true"]);
  });

  it("moves the plane with scroll progress, within 1% everywhere on the ground", () => {
    const { plane, root } = renderRunway();
    for (const y of [0, 51, 700, 1275, 2550, 3825, 4600]) {
      scrollTo(y);
      expect(Math.abs(offsetOf(plane) / TRACK - y / 5100)).toBeLessThan(0.01);
      expect(Number(root.dataset.progress)).toBeCloseTo(y / 5100, 3);
      expect(tiltOf(plane)).toBe(0);
    }
  });

  it("takes off past 92%: tilts to -12 degrees and leaves the track, and reverses", () => {
    const { plane } = renderRunway();
    scrollTo(5100 * 0.97);
    expect(tiltOf(plane)).toBe(-12);
    scrollTo(5100);
    expect(offsetOf(plane)).toBeGreaterThan(TRACK + 40 + 32); // past the strip's end
    scrollTo(5100 * 0.5);
    expect(tiltOf(plane)).toBe(0);
    expect(offsetOf(plane)).toBeCloseTo(TRACK / 2, 5);
  });

  it("moves the dashes with the scroll, looping every 48px", () => {
    const { container } = renderRunway();
    const dashes = container.querySelector<SVGGElement>('[data-part="dashes"]');
    scrollTo(100);
    expect(dashes?.style.transform).toBe("translateY(-4px)");
  });

  it("only ever writes transform and opacity", () => {
    const { plane, container } = renderRunway();
    scrollTo(5000);
    const dashes = container.querySelector<SVGGElement>('[data-part="dashes"]');
    const written = (element: HTMLElement | SVGElement | null) =>
      Array.from(element?.style ?? []).filter((name) => name !== "top");
    expect(written(plane).sort()).toEqual(["opacity", "transform"]);
    expect(written(dashes)).toEqual(["transform"]);
  });

  it("scrolls to the section and moves focus to its heading on click", () => {
    renderRunway();
    const section = document.getElementById("work");
    fireEvent.click(screen.getByRole("button", { name: "FLIGHT LOG / Work" }));
    expect(section?.scrollIntoView).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(document.getElementById("work-heading"));
  });

  it("with reduced motion jumps between markers and fades instead of taking off", () => {
    stubReducedMotion(true);
    const { plane } = renderRunway();
    scrollTo(300); // home is active: the plane rests on its marker
    expect(offsetOf(plane)).toBe(0);
    scrollTo(1000); // work is active
    expect(offsetOf(plane)).toBeCloseTo((900 / 5100) * TRACK, 5);
    scrollTo(1900); // still work: no gliding
    expect(offsetOf(plane)).toBeCloseTo((900 / 5100) * TRACK, 5);

    scrollTo(5100 * 0.96);
    expect(tiltOf(plane)).toBe(0);
    expect(Number(plane.style.opacity)).toBeCloseTo(0.5);
    scrollTo(5100);
    expect(Number(plane.style.opacity)).toBe(0);
  });
});
