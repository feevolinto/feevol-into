import type { Metadata } from "next";
import type { ReactNode } from "react";

import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MAIN_ID } from "@/components/layout/section-contract";
import { SkipLink } from "@/components/layout/SkipLink";
import { ThemeScript } from "@/components/theme/theme-script";
import { site } from "@/content/site";
import { fontVariables } from "@/styles/fonts";

import "@/styles/globals.css";

// Basic metadata so every page has a <title>. Full SEO (canonical URLs, Open Graph,
// JSON-LD) is FI-045.
export const metadata: Metadata = {
  title: { default: site.name, template: `%s · ${site.name}` },
  description: site.identityLine,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The font variables must sit on <html>: styles/globals.css reads them there.
    // The theme script sets `data-theme` on <html> before React hydrates, which is why
    // the attribute is not in the JSX and hydration warnings are off for this element.
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>
        {/* MOUNT: intro (Dev A, FI-023) — <IntroSequence />. A fixed overlay; while it is
            open its Skip intro button is the first focusable element, so it mounts
            before the skip link. */}
        <SkipLink />
        <Header />
        {/* MOUNT: runway (Dev A, FI-024) — <ScrollRunway />. Fixed; uses the 72px left
            gutter that `page-container` keeps free from 1024px up. */}
        <main id={MAIN_ID} tabIndex={-1}>
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
