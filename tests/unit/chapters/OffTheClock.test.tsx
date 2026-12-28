import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import OffTheClock from "@/components/chapters/OffTheClock";

let reducedMotion = false;
let inView = true;
let report: (isIntersecting: boolean) => void;

beforeEach(() => {
  reducedMotion = false;
  inView = true;
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("reduced-motion") && reducedMotion,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        report = (isIntersecting) => callback([{ isIntersecting }]);
      }
      observe() {
        report(inView);
      }
      disconnect() {}
    },
  );
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const untyped = () => document.querySelectorAll("[role=group] .opacity-0").length;
const line = (name: string) => screen.getByRole("button", { name: `"${name}",` });
const stateOf = (caption: string) =>
  screen
    .getByText(caption, { selector: "figcaption" })
    .closest("[data-state]")!
    .getAttribute("data-state");
const printed = () => screen.getByRole("status").textContent;

test("the code types once, when built", () => {
  const { rerender } = render(<OffTheClock layout="canvas" built={false} />);
  expect(untyped()).toBe(0);

  rerender(<OffTheClock layout="canvas" built />);
  expect(untyped()).toBeGreaterThan(0);
  act(() => vi.advanceTimersByTime(5000));
  expect(untyped()).toBe(0);

  rerender(<OffTheClock layout="canvas" built={false} />);
  rerender(<OffTheClock layout="canvas" built />);
  expect(untyped()).toBe(0);
});

test("typing waits until the screen is in view", () => {
  inView = false;
  render(<OffTheClock layout="stacked" built />);
  act(() => vi.advanceTimersByTime(5000));
  expect(untyped()).toBeGreaterThan(0);

  act(() => report(true));
  act(() => vi.advanceTimersByTime(5000));
  expect(untyped()).toBe(0);
});

test("with reduced motion the code is already typed", () => {
  reducedMotion = true;
  render(<OffTheClock layout="stacked" built />);
  expect(untyped()).toBe(0);
});

test("focusing a line finishes the typing", () => {
  render(<OffTheClock layout="stacked" built />);
  expect(untyped()).toBeGreaterThan(0);
  act(() => line("coffee").focus());
  expect(untyped()).toBe(0);
});

test("a line lights its photos, and a second press lets go", () => {
  render(<OffTheClock layout="stacked" built />);
  fireEvent.click(line("travel"));
  expect(line("travel")).toHaveAttribute("aria-pressed", "true");
  expect(stateOf("harbin")).toBe("lit");
  expect(stateOf("Vietnam")).toBe("lit");
  expect(stateOf("volleyball")).toBe("dimmed");

  fireEvent.click(line("travel"));
  expect(stateOf("harbin")).toBe("resting");
  expect(stateOf("volleyball")).toBe("resting");
});

test("the camera prints another photo", () => {
  render(<OffTheClock layout="stacked" built />);
  expect(screen.getByText("Your coffee photo")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Print another photo" }));
  expect(printed()).toBe("Printed: volleyball");
  expect(screen.queryByText("Your coffee photo")).not.toBeInTheDocument();
});

test("in production there is no coffee note, and nothing depends on it", () => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("NEXT_PUBLIC_SHOW_TODOS", "");
  render(<OffTheClock layout="stacked" built />);
  expect(screen.queryByText("Your coffee photo")).not.toBeInTheDocument();
  fireEvent.click(line("coffee"));
  expect(stateOf("harbin")).toBe("resting");

  const camera = screen.getByRole("button", { name: "Print another photo" });
  fireEvent.click(camera);
  expect(printed()).toBe("Printed: volleyball");
  for (let press = 0; press < 6; press++) fireEvent.click(camera);
  expect(printed()).toBe("Printed: volleyball");
});
