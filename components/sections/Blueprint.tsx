import { Section, SectionHeading } from "@/components/layout/Section";
import { getSection } from "@/content/sections";

// Stub (FI-018). FI-042 fills it in.
export function Blueprint() {
  return (
    <Section sectionKey="blueprint" className="min-h-svh">
      <SectionHeading sectionKey="blueprint">{getSection("blueprint").plainLabel}</SectionHeading>
    </Section>
  );
}
