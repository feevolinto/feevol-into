import { act, fireEvent, render, screen } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { AboutCanvas as Canvas } from "@/components/canvas/AboutCanvas";
import { CommentProvider } from "@/components/ui/CommentDialog";
import { type Chapter, type ChapterId, chapters } from "@/content/chapters";

// The chapters have their own tests. These stand-ins show what the canvas gives them.
vi.mock("@/components/chapters", async () => {
  const { chapters } = await import("@/content/chapters");
  const standIn = ({ slug }: Chapter) =>
    function StandIn({ layout, built }: { layout: string; built: boolean }) {
      return (
        <>
          <h2 id={`${slug}-heading`}>Story of {slug}</h2>
          <button type="button">{`${slug} ${layout} ${built ? "built" : "waiting"}`}</button>
        </>
      );
    };
  return {
    chapterComponents: Object.fromEntries(
      chapters.map((chapter) => [chapter.id, standIn(chapter)]),
    ) as Record<ChapterId, unknown>,
  };
});

const AboutCanvas = () => (
  <CommentProvider>
    <Canvas />
  </CommentProvider>
);

let wide: boolean;
let reduced: boolean;
let mediaListeners: Set<() => void>;

beforeEach(() => {
  wide = true;
  reduced = false;
  mediaListeners = new Set();
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", (query: string) => ({
    get matches() {
      return query.includes("reduced-motion") ? reduced : wide;
    },
    addEventListener: (_: string, listener: () => void) => mediaListeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => mediaListeners.delete(listener),
  }));
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(1440);
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(900);
  Element.prototype.animate = vi.fn(() => ({ cancel: vi.fn() }) as unknown as Animation);
  Element.prototype.setPointerCapture = vi.fn();
  Element.prototype.scrollIntoView = vi.fn();
  sessionStorage.clear();
  history.replaceState(null, "", "/about");
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const section = (slug: string) => document.getElementById(slug)!;
const content = (slug: string) => section(slug).querySelector("[data-content]")!;
const world = () => section("up-for-cs").parentElement!;
const place = () => document.querySelector("[aria-live]")!.textContent;
const buildButton = (name: string) => screen.getByRole("button", { name });
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

function drag(from: Element, dx: number) {
  const pointer = { pointerId: 1, pointerType: "mouse", button: 0, buttons: 1, clientY: 300 };
  fireEvent.pointerDown(from, { ...pointer, clientX: 500 });
  fireEvent.pointerMove(from, { ...pointer, clientX: 500 + dx });
  fireEvent.pointerUp(from, { ...pointer, clientX: 500 + dx });
  fireEvent.click(from);
}

test("the server's HTML has every chapter, readable and usable without JavaScript", () => {
  const html = renderToString(<AboutCanvas />);
  for (const { slug } of chapters) expect(html).toContain(`${slug} stacked built`);
  expect(html).not.toContain("inert");
});

test("hydration turns the page into a canvas without a mismatch", async () => {
  const host = document.createElement("div");
  host.innerHTML = renderToString(<AboutCanvas />);
  document.body.append(host);
  const onRecoverableError = vi.fn();
  const root = await act(() => hydrateRoot(host, <AboutCanvas />, { onRecoverableError }));
  expect(onRecoverableError).not.toHaveBeenCalled();
  expect(host.querySelector("main")).toHaveAttribute("data-canvas");
  act(() => root.unmount());
  host.remove();
});

test("an unbuilt chapter is inert, and its button builds it for the session", () => {
  const { unmount } = render(<AboutCanvas />);
  expect(content("up-for-cs")).toHaveAttribute("inert");

  fireEvent.click(buildButton("Build UP for CS"));
  wait(800); // the flight
  expect(screen.queryByRole("button", { name: "Build UP for CS" })).toBeNull();
  expect(content("up-for-cs")).toHaveAttribute("inert");
  expect(content("up-for-cs")).toHaveTextContent("waiting");

  wait(3000); // the agents
  expect(content("up-for-cs")).not.toHaveAttribute("inert");
  expect(content("up-for-cs")).toHaveTextContent("canvas built");
  expect(content("competitions")).toHaveAttribute("inert");
  expect(section("up-for-cs")).toHaveFocus();

  unmount();
  render(<AboutCanvas />);
  expect(content("up-for-cs")).not.toHaveAttribute("inert");
});

test("with reduced motion the camera jumps and the chapter is there at once", () => {
  reduced = true;
  render(<AboutCanvas />);
  fireEvent.click(buildButton("Build competitions"));
  expect(content("competitions")).not.toHaveAttribute("inert");
  expect(Element.prototype.animate).not.toHaveBeenCalled();
});

test("a folder flies to its chapter, sets the hash and builds it", () => {
  render(<AboutCanvas />);
  fireEvent.click(screen.getByRole("link", { name: "off the clock" }));
  expect(location.hash).toBe("#off-the-clock");
  expect(place()).toBe("Off the clock");
  wait(800);
  wait(3000);
  expect(content("off-the-clock")).not.toHaveAttribute("inert");
});

test("a hash in the address opens its chapter; an unknown one opens the landing", () => {
  history.replaceState(null, "", "/about#competitions");
  const { unmount } = render(<AboutCanvas />);
  expect(place()).toBe("Competitions");
  wait(100);
  wait(3000);
  expect(content("competitions")).not.toHaveAttribute("inert");

  unmount();
  history.replaceState(null, "", "/about#nowhere");
  render(<AboutCanvas />);
  expect(place()).toBe("Hello");
});

test("a drag across a frame pans and does not build; a click after it does", () => {
  render(<AboutCanvas />);
  const frame = section("where-it-started").querySelector("[data-build]")!;
  const before = world().style.transform;
  drag(frame, -200);
  expect(world().style.transform).not.toBe(before);
  wait(2400);
  expect(content("where-it-started")).toHaveAttribute("inert");

  fireEvent.click(frame);
  wait(800);
  wait(3000);
  expect(content("where-it-started")).not.toHaveAttribute("inert");
});

test("a drag that starts on a control does not pan", () => {
  render(<AboutCanvas />);
  const before = world().style.transform;
  drag(screen.getByRole("link", { name: "competitions" }).firstElementChild!, 200);
  expect(world().style.transform).toBe(before);
});

test("the wheel pans, but not over a field that scrolls", () => {
  render(<AboutCanvas />);
  const before = world().style.transform;
  const field = document.createElement("textarea");
  field.style.overflowY = "auto";
  Object.defineProperty(field, "scrollHeight", { value: 2000 });
  content("where-it-started").append(field);

  expect(fireEvent.wheel(field, { deltaY: 50 })).toBe(true); // left to the browser
  expect(world().style.transform).toBe(before);
  expect(fireEvent.wheel(section("where-it-started"), { deltaY: 50 })).toBe(false);
  expect(world().style.transform).not.toBe(before);
});

test("panning interrupts a flight, and the chapter is still built", () => {
  render(<AboutCanvas />);
  fireEvent.click(screen.getByRole("link", { name: "competitions" }));
  wait(300);
  fireEvent.wheel(world(), { deltaX: 10 });
  const stopped = world().style.transform;
  wait(600);
  expect(world().style.transform).toBe(stopped);
  wait(3000);
  expect(content("competitions")).not.toHaveAttribute("inert");
});

const goTo = (label: string) => {
  fireEvent.click(buildButton("Chapters"));
  fireEvent.click(screen.getByRole("button", { name: label }));
};

test("the chapter list flies to a chapter and builds it, and Fit shows everything", () => {
  render(<AboutCanvas />);
  goTo("UP for CS");
  expect(place()).toBe("UP for CS");
  expect(location.hash).toBe("#up-for-cs");
  wait(800);
  wait(3000);
  expect(content("up-for-cs")).not.toHaveAttribute("inert");

  fireEvent.click(buildButton("Fit"));
  expect(place()).toBe("Overview");
});

test("Reveal all builds every chapter, and Start over takes them back", () => {
  render(<AboutCanvas />);
  fireEvent.click(buildButton("Reveal all"));
  wait(800);
  wait(1300);
  wait(3000);
  expect(document.querySelector("[data-content][inert]")).toBeNull();

  fireEvent.click(buildButton("Start over"));
  expect(content("up-for-cs")).toHaveAttribute("inert");
  expect(place()).toBe("Hello");
});

test("the tour goes from chapter to chapter until the visitor takes over", () => {
  render(<AboutCanvas />);
  fireEvent.click(buildButton("Show me around"));
  expect(place()).toBe("Where it started");
  wait(6500);
  expect(place()).toBe("UP for CS");
  wait(800); // the flight
  fireEvent.wheel(world(), { deltaX: 1 });
  wait(12000);
  expect(place()).toBe("UP for CS");
});

test("once everything is built, the tour's button builds it all again", () => {
  render(<AboutCanvas />);
  fireEvent.click(buildButton("Reveal all"));
  wait(800);
  wait(1300);
  wait(3000);
  expect(screen.queryByRole("button", { name: "Reveal all" })).toBeNull();

  fireEvent.click(buildButton("Rewatch"));
  expect(content("where-it-started")).toHaveAttribute("inert");
  expect(content("up-for-cs")).toHaveAttribute("inert");
  wait(2000); // a look at the empty canvas
  expect(place()).not.toBe("Where it started");
  wait(400);
  expect(place()).toBe("Where it started");
  wait(800);
  wait(3000);
  expect(content("where-it-started")).not.toHaveAttribute("inert");
});

test("the hand pans from a link and does not follow it", () => {
  render(<AboutCanvas />);
  fireEvent.click(buildButton("Hand"));
  const link = screen.getByRole("link", { name: "competitions" });
  const before = world().style.transform;
  drag(link.firstElementChild!, 200);
  expect(world().style.transform).not.toBe(before);
  wait(0);
  fireEvent.click(link, { detail: 1 });
  expect(location.hash).toBe("");
});

test("a window that becomes too small shows every chapter, at the same place", () => {
  render(<AboutCanvas />);
  goTo("Where it started");
  wait(800);
  wide = false;
  act(() => mediaListeners.forEach((listener) => listener()));
  expect(document.querySelector("[inert]")).toBeNull();
  expect(world().style.transform).toBe("");
  expect(vi.mocked(Element.prototype.scrollIntoView).mock.contexts).toEqual([
    section("where-it-started"),
  ]);
});
