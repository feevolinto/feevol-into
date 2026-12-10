import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  // Turns off formatting rules that would fight Prettier. Keep it last of the shared configs.
  prettier,
  {
    rules: {
      // Spec: "No `any` without a comment explaining it" — disable per line with a reason.
      "@typescript-eslint/no-explicit-any": "error",
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "coverage/**",
    "playwright-report/**",
    "test-results/**",
    ".lighthouseci/**",
    ".vercel/**",
    "next-env.d.ts",
  ]),
]);
