import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { introScriptSource } from "@/components/intro/intro-script";
import { INTRO_ATTRIBUTE, INTRO_PLAYING } from "@/components/intro/intro-state";
import {
  INTRO_BEATS,
  INTRO_SKIP_FADE_MS,
  INTRO_STORAGE_KEY,
  INTRO_ZOOM,
} from "@/components/intro/intro-timing";
import { IntroSequence } from "@/components/intro/IntroSequence";

// The movement (intro-timeline.ts, Web Animations) is replaced by a spy: these tests
// are about when the intro plays and how it ends. intro-scene.test.tsx covers the rest.
const timeline = vi.hoisted(() => ({ pause: vi.fn(), playIntro: vi.fn() }));
vi.mock("@/components/intro/intro-timeline", () => ({
  playIntro: timeline.playIntro.mockImplementation(() => ({ pause: timeline.pause })),
}));

const root = document.documentElement;
const MOTTO = "Think Beyond. Build Without Limits.";

function stubReducedMotion(matches: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({ matches, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
  );
}

/** Runs the pre-paint script the way the browser does. */
function runScript() {
  new Function(introScriptSource)();
}

beforeEach(() => {
  localStorage.clear();
  root.removeAttribute(INTRO_ATTRIBUTE);
  window.history.replaceState(null, "", "/");
  stubReducedMotion(false);
});

afterEach(() => {
  timeline.playIntro.mockClear();
  timeline.pause.mockClear();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  root.removeAttribute(INTRO_ATTRIBUTE);
  document.body.replaceChildren();
});

describe("timings", () => {
  it("are the spec's beats", () => {
    expect(INTRO_BEATS).toEqual({ zoomOut: 1.6, takeoff: 3.0, arrival: 4.6, end: 5.0 });
    expect(INTRO_ZOOM).toBe(3.2);
    expect(INTRO_STORAGE_KEY).toBe("fi:intro-seen");
    expect(INTRO_SKIP_FADE_MS).toBeLessThanOrEqual(200);
  });
});

describe("pre-paint script", () => {
  it("on a first visit sets the flag and marks <html>", () => {
    runScript();
    expect(root.getAttribute(INTRO_ATTRIBUTE)).toBe(INTRO_PLAYING);
    expect(localStorage.getItem(INTRO_STORAGE_KEY)).not.toBeNull();
  });

  it("does nothing once the flag exists, so a reload skips the intro", () => {
    runScript();
    root.removeAttribute(INTRO_ATTRIBUTE);
    runScript();
    expect(root.hasAttribute(INTRO_ATTRIBUTE)).toBe(false);
  });

  it("never plays with reduced motion, and leaves the flag unset", () => {
    stubReducedMotion(true);
    runScript();
    expect(root.hasAttribute(INTRO_ATTRIBUTE)).toBe(false);
    expect(localStorage.getItem(INTRO_STORAGE_KEY)).toBeNull();
  });

  it("plays on the home page only", () => {
    window.history.replaceState(null, "", "/work/frizko");
    runScript();
    expect(root.hasAttribute(INTRO_ATTRIBUTE)).toBe(false);
    expect(localStorage.getItem(INTRO_STORAGE_KEY)).toBeNull();
  });

  it.each(["getItem", "setItem"] as const)("skips the intro when storage %s throws", (method) => {
    vi.spyOn(Storage.prototype, method).mockImplementation(() => {
      throw new Error("denied");
    });
    expect(runScript).not.toThrow();
    expect(root.hasAttribute(INTRO_ATTRIBUTE)).toBe(false);
  });

  it("is plain ES5 with no closing script tag", () => {
    expect(introScriptSource).not.toMatch(/=>|\bconst\b|\blet\b|`|<\/script/);
  });
});

describe("IntroSequence", () => {
  /** The intro mounted first, before the skip link and <main>, as in the layout. */
  function renderIntro() {
    const view = render(
      <>
        <IntroSequence
          motto={MOTTO}
          skipLabel="Skip intro"
          scene={<div data-intro-scene="" data-testid="scene" />}
        />
        <a href="#main" id="skip">
          Skip to content
        </a>
        <main id="main" tabIndex={-1}>
          <h1 id="home-heading" tabIndex={-1}>
            Feevol Into
          </h1>
        </main>
      </>,
    );
    return { ...view, overlay: view.container.firstElementChild as HTMLElement };
  }
  const skipLink = () => document.getElementById("skip") as HTMLElement;
  const main = () => document.getElementById("main") as HTMLElement;

  it("holds the scene's first frame in the page but nothing to focus when not playing", () => {
    const { overlay } = renderIntro();
    expect(overlay).toHaveAttribute("data-intro-overlay", "idle");
    // In the HTML for every visitor (CSS hides the overlay), so it paints with the page.
    expect(within(overlay).getByTestId("scene")).toBeInTheDocument();
    expect(overlay).not.toHaveAttribute("role");
    expect(screen.queryByRole("button")).toBeNull();
    expect(main().inert).toBeFalsy();
    expect(timeline.playIntro).not.toHaveBeenCalled();
  });

  it("while playing shows Skip intro first and makes the rest of the page inert", async () => {
    root.setAttribute(INTRO_ATTRIBUTE, INTRO_PLAYING);
    const { overlay } = renderIntro();
    expect(overlay).toHaveAttribute("data-intro-overlay", "play");
    expect(screen.getByRole("dialog", { name: MOTTO })).toBe(overlay);

    const skip = screen.getByRole("button", { name: "Skip intro" });
    expect(document.querySelector("a[href], button, [tabindex='0']")).toBe(skip);
    expect(skipLink().inert).toBe(true);
    expect(main().inert).toBe(true);
    // The movement is loaded and started on the server-rendered scene.
    await vi.waitFor(() => expect(timeline.playIntro).toHaveBeenCalledTimes(1));
    expect(timeline.playIntro.mock.calls[0]?.[0]).toBe(screen.getByTestId("scene"));
  });

  it("starts the clock just ahead of the first contentful paint, when the first frame appeared", () => {
    vi.useFakeTimers();
    root.setAttribute(INTRO_ATTRIBUTE, INTRO_PLAYING);
    vi.spyOn(performance, "now").mockReturnValue(2000);
    vi.spyOn(performance, "getEntriesByName").mockReturnValue([
      { startTime: 800 } as PerformanceEntry,
    ]);
    renderIntro();
    // 800 - 150 + 4600 = 5250: 3250ms after this code ran.
    act(() => vi.advanceTimersByTime(3249));
    expect(root.getAttribute(INTRO_ATTRIBUTE)).toBe(INTRO_PLAYING);
    act(() => vi.advanceTimersByTime(1));
    expect(root.hasAttribute(INTRO_ATTRIBUTE)).toBe(false);
  });

  describe("ending", () => {
    beforeEach(() => {
      vi.useFakeTimers();
      root.setAttribute(INTRO_ATTRIBUTE, INTRO_PLAYING);
    });

    function expectEnded(overlay: HTMLElement) {
      expect(root.hasAttribute(INTRO_ATTRIBUTE)).toBe(false);
      expect(main().inert).toBe(false);
      expect(skipLink().inert).toBe(false);
      expect(overlay).toHaveAttribute("data-intro-overlay", "leaving");
    }

    it("Skip intro ends it at once, moves focus to the hero heading, and is gone within 200ms", () => {
      const { overlay } = renderIntro();
      fireEvent.click(screen.getByRole("button", { name: "Skip intro" }));
      expectEnded(overlay);
      expect(document.activeElement).toBe(document.getElementById("home-heading"));
      expect(overlay.style.getPropertyValue("--intro-fade")).toBe(`${INTRO_SKIP_FADE_MS}ms`);

      act(() => vi.advanceTimersByTime(200));
      expect(overlay).toHaveAttribute("data-intro-overlay", "idle");
      expect(screen.queryByRole("button")).toBeNull();
    });

    it("holds the picture still once it ends", async () => {
      renderIntro();
      await vi.waitFor(() => expect(timeline.playIntro).toHaveBeenCalled());
      fireEvent.keyDown(window, { key: "Escape" });
      expect(timeline.pause).toHaveBeenCalled();
    });

    it("Esc does the same", () => {
      const { overlay } = renderIntro();
      fireEvent.keyDown(window, { key: "Escape" });
      expectEnded(overlay);
      expect(document.activeElement).toBe(document.getElementById("home-heading"));
      act(() => vi.advanceTimersByTime(200));
      expect(overlay).toHaveAttribute("data-intro-overlay", "idle");
    });

    it("ignores other keys", () => {
      renderIntro();
      fireEvent.keyDown(window, { key: "Enter" });
      expect(root.getAttribute(INTRO_ATTRIBUTE)).toBe(INTRO_PLAYING);
    });

    it("ends by itself at 4.6s, fades for 0.4s, and is over by 5.0s", () => {
      vi.spyOn(performance, "now").mockReturnValue(0);
      const { overlay } = renderIntro();
      act(() => vi.advanceTimersByTime(4599));
      expect(root.getAttribute(INTRO_ATTRIBUTE)).toBe(INTRO_PLAYING);

      act(() => vi.advanceTimersByTime(1));
      expectEnded(overlay);
      expect(overlay.style.getPropertyValue("--intro-fade")).toBe("400ms");
      // Nobody touched the keyboard: focus is not moved, so no ring appears.
      expect(document.activeElement).toBe(document.body);

      act(() => vi.advanceTimersByTime(400));
      expect(overlay).toHaveAttribute("data-intro-overlay", "idle");
    });

    it("counts from the page's start, giving up at most one second of the still view", () => {
      // The code arrived 600ms after the page started: 4.0s are left.
      vi.spyOn(performance, "now").mockReturnValue(600);
      renderIntro();
      act(() => vi.advanceTimersByTime(3999));
      expect(root.getAttribute(INTRO_ATTRIBUTE)).toBe(INTRO_PLAYING);
      act(() => vi.advanceTimersByTime(1));
      expect(root.hasAttribute(INTRO_ATTRIBUTE)).toBe(false);
    });

    it("on a slow connection still shows 3.6s of intro after its code arrives", () => {
      vi.spyOn(performance, "now").mockReturnValue(2500);
      renderIntro();
      act(() => vi.advanceTimersByTime(3599));
      expect(root.getAttribute(INTRO_ATTRIBUTE)).toBe(INTRO_PLAYING);
      act(() => vi.advanceTimersByTime(1));
      expect(root.hasAttribute(INTRO_ATTRIBUTE)).toBe(false);
    });

    it("moves focus to the heading at the natural end if it was on the Skip button", () => {
      vi.spyOn(performance, "now").mockReturnValue(0);
      renderIntro();
      screen.getByRole("button", { name: "Skip intro" }).focus();
      act(() => vi.advanceTimersByTime(4600));
      expect(document.activeElement).toBe(document.getElementById("home-heading"));
    });

    it("ends only once", () => {
      vi.spyOn(performance, "now").mockReturnValue(0);
      const { overlay } = renderIntro();
      fireEvent.click(screen.getByRole("button", { name: "Skip intro" }));
      act(() => vi.advanceTimersByTime(200));
      main().focus();
      act(() => vi.advanceTimersByTime(5000));
      expect(document.activeElement).toBe(main());
      expect(overlay).toHaveAttribute("data-intro-overlay", "idle");
    });
  });
});
