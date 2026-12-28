import type { Metadata } from "next";
import { Caveat, Google_Sans_Code, Google_Sans_Flex } from "next/font/google";
import type { ReactNode } from "react";

import { introScript } from "@/components/landing/intro/introScript";
import { CommentProvider } from "@/components/ui/CommentDialog";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import { themeScript } from "@/lib/theme";

import "@/styles/globals.css";

const sans = Google_Sans_Flex({ subsets: ["latin"], variable: "--font-google-sans-flex" });
const hand = Caveat({ subsets: ["latin"], weight: "700", variable: "--font-caveat" });
const code = Google_Sans_Code({
  subsets: ["latin"],
  weight: "500",
  variable: "--font-google-sans-code",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} · ${site.role}`, template: `%s · ${site.name}` },
  description: `${site.tagline} ${site.intro}`,
  // The picture for shared links is opengraph-image.png, next to this file.
  openGraph: { type: "website", siteName: site.name },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The scripts set data-theme and data-intro on <html> before React hydrates.
    <html
      lang="en"
      className={cn(sans.variable, hand.variable, code.variable)}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body>
        <a
          href="#content"
          className="fixed top-3 left-3 z-50 -translate-y-20 rounded-full bg-fg px-5 py-3 text-bg focus:translate-y-0"
        >
          Skip to content
        </a>
        <CommentProvider>
          <SiteHeader />
          {children}
        </CommentProvider>
      </body>
    </html>
  );
}
