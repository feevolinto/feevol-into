import { Figtree, JetBrains_Mono } from "next/font/google";

/**
 * Site fonts (FI-010), self-hosted by `next/font`: the files are downloaded at
 * build time and served from this origin, so `font-src 'self'` holds.
 *
 * Figtree is the geometric sans for headings and body. JetBrains Mono is for flight
 * data and labels. Both are variable fonts, so each is one file for every weight.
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
  // Mono is never the first text painted, so it is fetched when first used.
  preload: false,
  // The automatic fallback is a resized Arial, which is not monospaced.
  adjustFontFallback: false,
  fallback: ["ui-monospace", "SF Mono", "Menlo", "monospace"],
});

/** Class names that define `--font-figtree` and `--font-jetbrains-mono`. */
export const fontVariables = `${fontSans.variable} ${fontMono.variable}`;
