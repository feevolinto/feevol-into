import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";

import { ThemeSwitch } from "@/components/ui/ThemeSwitch";
import { getTheme, themeScript } from "@/lib/theme";

const runThemeScript = () => new Function(themeScript)();

beforeEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
});

test("the first visit is dark", () => {
  runThemeScript();
  expect(getTheme()).toBe("dark");
});

test("the switch turns light on and a reload remembers it", async () => {
  render(<ThemeSwitch />);
  const button = screen.getByRole("button", { name: "Light theme" });
  await userEvent.click(button);
  expect(getTheme()).toBe("light");
  expect(button).toHaveAttribute("aria-pressed", "true");

  delete document.documentElement.dataset.theme;
  runThemeScript();
  expect(getTheme()).toBe("light");
});

test("switching back to dark is remembered too", async () => {
  render(<ThemeSwitch />);
  await userEvent.dblClick(screen.getByRole("button"));
  runThemeScript();
  expect(getTheme()).toBe("dark");
});

test("blocked storage neither breaks the script nor the switch", async () => {
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw new Error("blocked");
  });
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("blocked");
  });
  expect(runThemeScript).not.toThrow();
  render(<ThemeSwitch />);
  await userEvent.click(screen.getByRole("button"));
  expect(getTheme()).toBe("light");
});
