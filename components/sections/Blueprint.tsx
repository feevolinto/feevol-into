import { Section, SectionHeading } from "@/components/layout/Section";
import { site } from "@/content/site";

// Stub (FI-018). FI-042 fills it in.
export function Blueprint() {
  return (
    <Section sectionKey="blueprint" className="min-h-svh">
      <SectionHeading sectionKey="blueprint">{site.sections.blueprint.plain}</SectionHeading>
    </Section>
  );
}
