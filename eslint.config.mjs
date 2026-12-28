import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  // Turns off formatting rules that would fight Prettier. Keep it last.
  prettier,
  globalIgnores([".next/**", "out/**", "coverage/**", ".vercel/**", "next-env.d.ts"]),
]);
