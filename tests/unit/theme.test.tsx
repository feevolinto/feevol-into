import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { themeScriptSource, ThemeScript } from "@/components/theme/theme-script";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import {
  readStoredTheme,
  resolveTheme,
  storeTheme,
  themeForHour,
  THEME_STORAGE_KEY,
} from "@/lib/theme";

const root = document.documentElement;

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

const brokenStorage = () => {
  throw new DOMException("denied", "SecurityError");
};

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  root.removeAttribute("data-theme");
});

describe("themeForHour", () => {
  it.each([
    [5, 59, "night"],
    [6, 0, "dawn"],
    [17, 59, "dawn"],
    [18, 0, "night"],
    [0, 0, "night"],
    [12, 0, "dawn"],
    [23, 59, "night"],
  ])("%i:%i is %s", (hour, minute, expected) => {
    expect(themeForHour(new Date(2026, 0, 15, hour, minute).getHours())).toBe(expected);
  });
});

describe("resolveTheme", () => {
  it("lets the stored choice win over the hour", () => {
    expect(resolveTheme({ stored: "night", hour: 12 })).toBe("night");
    expect(resolveTheme({ stored: "dawn", hour: 23 })).toBe("dawn");
  });

  it("falls back to the hour when nothing valid is stored", () => {
    for (const stored of [null, undefined, "", "dark", "DAWN", 1]) {
      expect(resolveTheme({ stored, hour: 12 })).toBe("dawn");
      expect(resolveTheme({ stored, hour: 2 })).toBe("night");
    }
  });
});

describe("theme storage", () => {
  it("reads only valid themes", () => {
    expect(readStoredTheme(() => memoryStorage({ [THEME_STORAGE_KEY]: "night" }))).toBe("night");
    expect(readStoredTheme(() => memoryStorage({ [THEME_STORAGE_KEY]: "dark" }))).toBeNull();
    expect(readStoredTheme(() => memoryStorage())).toBeNull();
  });

  it("tolerates storage that throws on access, on read and on write", () => {
    const throwing = {
      getItem: brokenStorage,
      setItem: brokenStorage,
    };
    expect(readStoredTheme(brokenStorage)).toBeNull();
    expect(readStoredTheme(() => throwing)).toBeNull();
    expect(storeTheme("night", brokenStorage)).toBe(false);
    expect(storeTheme("night", () => throwing)).toBe(false);
  });

  it("writes the choice under fi:theme", () => {
    const storage = memoryStorage();
    expect(storeTheme("night", () => storage)).toBe(true);
    expect(storage.getItem("fi:theme")).toBe("night");
  });
});

describe("pre-paint theme script", () => {
  const run = (hour: number, storage: unknown) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 15, hour, 30));
    vi.stubGlobal("localStorage", storage);
    root.removeAttribute("data-theme");
    // The script is a string on purpose: it ships inline in <head>.
    new Function(themeScriptSource)();
    return root.getAttribute("data-theme");
  };

  it("agrees with resolveTheme for every hour and stored value", () => {
    for (let hour = 0; hour < 24; hour += 1) {
      for (const stored of [null, "dawn", "night", "dark"]) {
        const storage = memoryStorage(stored === null ? {} : { [THEME_STORAGE_KEY]: stored });
        expect(run(hour, storage), `hour ${hour}, stored ${stored}`).toBe(
          resolveTheme({ stored, hour }),
        );
      }
    }
  });

  it("uses the hour when storage throws", () => {
    const throwing = { getItem: brokenStorage };
    expect(run(9, throwing)).toBe("dawn");
    expect(run(21, throwing)).toBe("night");
  });

  it("renders as a plain inline script with no nonce, hash or src", () => {
    const { container } = render(<ThemeScript />);
    const script = container.querySelector("script");
    expect(script?.innerHTML).toBe(themeScriptSource);
    expect(script?.getAttributeNames()).toEqual([]);
  });
});

describe("ThemeToggle", () => {
  const renderToggle = () =>
    render(<ThemeToggle switchToNightLabel="To night (test)" switchToDawnLabel="To dawn (test)" />);

  it("is a button named for the theme it switches to", () => {
    root.setAttribute("data-theme", "dawn");
    renderToggle();
    expect(screen.getByRole("button", { name: "To night (test)" })).toHaveAttribute(
      "type",
      "button",
    );
  });

  it("starts from the theme already on <html>", () => {
    root.setAttribute("data-theme", "night");
    renderToggle();
    expect(screen.getByRole("button", { name: "To dawn (test)" })).toBeInTheDocument();
  });

  it("switches the theme, stores the choice and updates its name", async () => {
    root.setAttribute("data-theme", "dawn");
    window.localStorage.removeItem(THEME_STORAGE_KEY);
    renderToggle();
    await userEvent.click(screen.getByRole("button"));
    expect(root).toHaveAttribute("data-theme", "night");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("night");
    expect(await screen.findByRole("button", { name: "To dawn (test)" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button"));
    expect(root).toHaveAttribute("data-theme", "dawn");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dawn");
  });

  it("works by keyboard", async () => {
    root.setAttribute("data-theme", "dawn");
    renderToggle();
    await userEvent.tab();
    expect(screen.getByRole("button")).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(root).toHaveAttribute("data-theme", "night");
  });

  it("still switches when storage is unavailable", async () => {
    root.setAttribute("data-theme", "dawn");
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(brokenStorage);
    renderToggle();
    await userEvent.click(screen.getByRole("button"));
    expect(root).toHaveAttribute("data-theme", "night");
  });

  it("follows a theme change made elsewhere", async () => {
    root.setAttribute("data-theme", "dawn");
    renderToggle();
    await act(async () => {
      root.setAttribute("data-theme", "night");
      await Promise.resolve();
    });
    expect(await screen.findByRole("button", { name: "To dawn (test)" })).toBeInTheDocument();
  });
});
