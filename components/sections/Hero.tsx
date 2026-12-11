import { Suspense } from "react";

import { Section, SectionHeading } from "@/components/layout/Section";
import { site } from "@/content/site";

import { HeroDotPortrait } from "./HeroDotPortrait";
import { HeroRoleRotator } from "./HeroRoleRotator";

// Stub (FI-018) with the RoleRotator and the DotPortrait mounted plainly so FI-021 and
// FI-022 can be reviewed.
// FI-020 replaces the layout. Keep the Section root and an <h1> that carries
// sectionHeadingProps("home").
export function Hero() {
  return (
    <Section sectionKey="home" className="min-h-svh">
      <SectionHeading sectionKey="home" as="h1">
        {site.name}
      </SectionHeading>
      <div className="mt-8 max-w-2xl rounded-card bg-board p-4 sm:p-6">
        <HeroRoleRotator
          roles={site.roles}
          shortForms={site.roleShortForms}
          reducedMotionRole={site.hero.reducedMotionRole}
          label={site.hero.rolesLabel}
        />
      </div>
      <div className="mt-8 w-full max-w-sm">
        {/* PhotoSlot is an async Server Component. The boundary costs nothing in the
            prerendered page (the portrait is in the HTML) and lets the section render
            in synchronous unit tests, which cannot wait for it. */}
        <Suspense>
          <HeroDotPortrait />
        </Suspense>
      </div>
    </Section>
  );
}
