import { Section, SectionHeading } from "@/components/layout/Section";
import { sections } from "@/content/sections";

// Stub (FI-018). FI-043 fills it in.
export function About() {
  return (
    <Section sectionKey="about" className="min-h-svh">
      <SectionHeading sectionKey="about">{sections.about.plain}</SectionHeading>
    </Section>
  );
}
