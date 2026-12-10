import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // Mirrors the "@/*" path alias in tsconfig.json.
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)).replace(/\/$/, "") },
  },
  oxc: {
    jsx: { runtime: "automatic" },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    // Unit tests live in tests/unit/ or sit beside the code as *.test.ts(x).
    // tests/e2e/ belongs to Playwright and is never collected here.
    include: [
      "tests/unit/**/*.test.{ts,tsx}",
      "{app,components,content,lib,scripts}/**/*.test.{ts,tsx}",
    ],
    exclude: ["node_modules/**", ".next/**", "tests/e2e/**"],
    restoreMocks: true,
  },
});
