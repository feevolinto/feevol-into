import { Section, SectionHeading } from "@/components/layout/Section";
import { getSection } from "@/content/sections";

// Stub (FI-018). FI-044 fills it in.
export function Horizon() {
  return (
    <Section sectionKey="horizon" className="min-h-svh">
      <SectionHeading sectionKey="horizon">{getSection("horizon").plainLabel}</SectionHeading>
    </Section>
  );
}
