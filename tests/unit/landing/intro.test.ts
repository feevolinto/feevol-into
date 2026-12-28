import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { introScript } from "@/components/landing/intro/introScript";

const root = document.documentElement;
const open = (url: string) => {
  window.history.replaceState(null, "", url);
  window.eval(introScript);
};

beforeEach(() => {
  vi.useFakeTimers();
  performance.getEntriesByType ??= () => [];
});

afterEach(() => {
  vi.runAllTimers();
  vi.useRealTimers();
  window.history.replaceState(null, "", "/");
});

test("plays at the front door and any key skips it", () => {
  open("/");
  expect(root.dataset.intro).toBe("on");
  window.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab" }));
  expect(root.dataset.intro).toBe("out");
  vi.runAllTimers();
  expect(root.dataset.intro).toBeUndefined();
});

test("never stays, even if its animation does not run", () => {
  open("/");
  vi.runAllTimers();
  expect(root.dataset.intro).toBeUndefined();
});

test.each(["/about", "/?tab=notes"])("does not play on %s", (url) => {
  open(url);
  expect(root.dataset.intro).toBeUndefined();
});
