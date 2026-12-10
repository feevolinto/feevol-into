import { Section, SectionHeading } from "@/components/layout/Section";
import { getSection } from "@/content/sections";

// Stub (FI-018). FI-041 fills it in.
export function Engine() {
  return (
    <Section sectionKey="engine" className="min-h-svh">
      <SectionHeading sectionKey="engine">{getSection("engine").plainLabel}</SectionHeading>
    </Section>
  );
}
