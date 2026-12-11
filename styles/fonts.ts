import { Figtree, JetBrains_Mono } from "next/font/google";

/**
 * Site fonts (FI-010), self-hosted by `next/font`: the files are downloaded at
 * build time and served from this origin, so `font-src 'self'` holds.
 *
 * Figtree is the geometric sans for headings and body. JetBrains Mono is for flight
 * data and labels. Both are variable fonts, so each is one file for every weight.
 * `next/font` generates a size-adjusted fallback face for each, which keeps text
 * from shifting when the web font swaps in (CLS budget).
 *
 * Usage (app/layout.tsx): put `fontVariables` on <html>. Nothing goes on <body>:
 * styles/globals.css reads the two CSS variables and sets the families.
 */
export const fontSans = Figtree({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-figtree",
});

export const fontMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jetbrains-mono",
  // Preloaded since FI split-flap: the hero board's tiles are set in it, above the fold.
  preload: true,
});

/** Class names that define `--font-figtree` and `--font-jetbrains-mono`. */
export const fontVariables = `${fontSans.variable} ${fontMono.variable}`;
