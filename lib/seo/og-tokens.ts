import { readFileSync } from "node:fs";
import path from "node:path";

/**
 * Colours for the Open Graph images, read from styles/globals.css at build time.
 *
 * `next/og` draws an image outside the browser, so CSS variables and Tailwind classes do
 * not exist there. Reading the night theme's values from the stylesheet keeps the Design
 * Engineer's file the only place a colour is written; no hex value lives in this folder.
 */

const TOKENS = [
  "sky-top",
  "sky-bottom",
  "ink",
  "ink-muted",
  "brand",
  "accent",
  "board-bg",
  "board-dot-off",
] as const;

export type OgTokenName = (typeof TOKENS)[number];
export type OgTokens = Readonly<Record<OgTokenName, string>>;

/** Extracts the night theme's tokens from the text of styles/globals.css. */
export function parseNightTokens(css: string): OgTokens {
  const block = /\[data-theme="night"\]\s*\{([^}]*)\}/.exec(css)?.[1];
  if (block === undefined) {
    throw new Error('styles/globals.css has no [data-theme="night"] block');
  }

  const values = new Map<string, string>();
  for (const match of block.matchAll(/--([a-z0-9-]+)\s*:\s*([^;]+);/g)) {
    if (match[1] !== undefined && match[2] !== undefined) values.set(match[1], match[2].trim());
  }

  const entries = TOKENS.map((name) => {
    const value = values.get(name);
    if (value === undefined) {
      throw new Error(`styles/globals.css: the night theme does not define --${name}`);
    }
    return [name, value] as const;
  });
  return Object.fromEntries(entries) as OgTokens;
}

let cached: OgTokens | null = null;

export function getOgTokens(): OgTokens {
  cached ??= parseNightTokens(
    readFileSync(path.join(process.cwd(), "styles", "globals.css"), "utf8"),
  );
  return cached;
}
