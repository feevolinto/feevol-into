import type { Metadata } from "next";
import type { ReactNode } from "react";

import { MAIN_ID } from "@/components/layout/section-contract";
import { SkipLink } from "@/components/layout/SkipLink";
import { shell } from "@/content/sections";
import { fontVariables } from "@/styles/fonts";

import "@/styles/globals.css";

// Basic metadata so every page has a <title>. Full SEO (canonical URLs, Open Graph,
// JSON-LD) is FI-045.
export const metadata: Metadata = {
  title: { default: shell.name, template: `%s · ${shell.name}` },
  description: shell.description,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The font variables must sit on <html>: styles/globals.css reads them there.
    <html lang="en" className={fontVariables}>
      <head>
        {/* MOUNT: theme-script (Design, FI-011) — the inline pre-paint script that sets
            data-theme on <html>. Add suppressHydrationWarning to <html> with it. */}
      </head>
      <body>
        {/* MOUNT: intro (Dev A, FI-023) — <IntroSequence />. A fixed overlay; while it is
            open its Skip intro button is the first focusable element, so it mounts
            before the skip link. */}
        <SkipLink />
        {/* MOUNT: header (Dev C, FI-040) — <Header /> */}
        {/* MOUNT: runway (Dev A, FI-024) — <ScrollRunway />. Fixed; uses the 72px left
            gutter that `page-container` keeps free from 1024px up. */}
        <main id={MAIN_ID} tabIndex={-1}>
          {children}
        </main>
        {/* MOUNT: footer (Dev C, FI-040) — <Footer /> */}
      </body>
    </html>
  );
}
