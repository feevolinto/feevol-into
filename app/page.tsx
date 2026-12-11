import type { Metadata } from "next";

import { JsonLd } from "@/components/layout/JsonLd";
import { About } from "@/components/sections/About";
import { Blueprint } from "@/components/sections/Blueprint";
import { Engine } from "@/components/sections/Engine";
import { FlightLog } from "@/components/sections/FlightLog";
import { Hero } from "@/components/sections/Hero";
import { Horizon } from "@/components/sections/Horizon";
import { buildPersonJsonLd } from "@/lib/seo/json-ld";
import { buildHomeMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildHomeMetadata();

// The one-page site: six sections in the spec's order ("Section specs" in docs/SPEC.md).
// `<main>` lives in app/layout.tsx. The order must match `site.sections` in content/site.ts.
export default function HomePage() {
  return (
    <>
      <JsonLd data={buildPersonJsonLd()} />
      <Hero />
      <FlightLog />
      <Engine />
      <Blueprint />
      <About />
      <Horizon />
    </>
  );
}
