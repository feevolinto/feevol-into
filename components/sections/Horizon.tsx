import { Section, SectionHeading } from "@/components/layout/Section";
import { site } from "@/content/site";

// Stub (FI-018). FI-044 fills it in.
export function Horizon() {
  return (
    <Section sectionKey="horizon" className="min-h-svh">
      <SectionHeading sectionKey="horizon">{site.sections.horizon.plain}</SectionHeading>
    </Section>
  );
}
