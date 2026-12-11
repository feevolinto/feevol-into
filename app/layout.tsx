import type { Metadata } from "next";
import type { ReactNode } from "react";

import { IntroScript } from "@/components/intro/intro-script";
import { IntroScene } from "@/components/intro/IntroScene";
import { IntroSequence } from "@/components/intro/IntroSequence";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MAIN_ID } from "@/components/layout/section-contract";
import { SkipLink } from "@/components/layout/SkipLink";
import { ThemeScript } from "@/components/theme/theme-script";
import { site } from "@/content/site";
import { buildRootMetadata } from "@/lib/seo/metadata";
import { fontVariables } from "@/styles/fonts";

import "@/styles/globals.css";

// Defaults for every route (FI-045). Each page adds its own title, description and
// canonical URL; Open Graph images come from the `opengraph-image` files.
export const metadata: Metadata = buildRootMetadata();

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The font variables must sit on <html>: styles/globals.css reads them there.
    // The theme script sets `data-theme` on <html> before React hydrates, which is why
    // the attribute is not in the JSX and hydration warnings are off for this element.
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        <ThemeScript />
        <IntroScript />
      </head>
      <body>
        {/* MOUNT: intro (Dev A, FI-023) — <IntroSequence />. A fixed overlay; while it is
            open its Skip intro button is the first focusable element, so it mounts
            before the skip link. */}
        <IntroSequence
          motto={site.motto}
          skipLabel={site.intro.skip}
          scene={<IntroScene motto={site.motto} />}
        />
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
