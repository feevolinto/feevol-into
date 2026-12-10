import { About } from "@/components/sections/About";
import { Blueprint } from "@/components/sections/Blueprint";
import { Engine } from "@/components/sections/Engine";
import { FlightLog } from "@/components/sections/FlightLog";
import { Hero } from "@/components/sections/Hero";
import { Horizon } from "@/components/sections/Horizon";

// The one-page site: six sections in the spec's order ("Section specs" in docs/SPEC.md).
// `<main>` lives in app/layout.tsx. The order must match `site.sections` in content/site.ts.
export default function HomePage() {
  return (
    <>
      <Hero />
      <FlightLog />
      <Engine />
      <Blueprint />
      <About />
      <Horizon />
    </>
  );
}
