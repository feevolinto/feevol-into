import { Section, SectionHeading } from "@/components/layout/Section";
import { site } from "@/content/site";

import { HeroRoleRotator } from "./HeroRoleRotator";

// Stub (FI-018) with the RoleRotator mounted on a plain board so FI-021 can be reviewed.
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
    </Section>
  );
}
