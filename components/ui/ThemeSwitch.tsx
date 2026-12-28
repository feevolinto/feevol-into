"use client";

import { useSyncExternalStore } from "react";

import { MoonIcon, SunIcon } from "@/components/ui/icons";
import { type Theme, getTheme, onThemeChange, setTheme } from "@/lib/theme";

export function ThemeSwitch() {
  const theme = useSyncExternalStore<Theme>(onThemeChange, getTheme, () => "dark");
  return (
    <button
      data-feevol="hover"
      type="button"
      aria-label="Light theme"
      aria-pressed={theme === "light"}
      onClick={() => setTheme(theme === "light" ? "dark" : "light")}
      className="grid size-11 place-items-center rounded-full text-2xl transition-colors hover:bg-raise"
    >
      {/* CSS picks the icon, so it is right before hydration. */}
      <MoonIcon className="light:hidden" />
      <SunIcon className="hidden light:block" />
    </button>
  );
}
