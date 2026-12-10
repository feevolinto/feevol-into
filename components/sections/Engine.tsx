import { Section, SectionHeading } from "@/components/layout/Section";
import { site } from "@/content/site";

// Stub (FI-018). FI-041 fills it in.
export function Engine() {
  return (
    <Section sectionKey="engine" className="min-h-svh">
      <SectionHeading sectionKey="engine">{site.sections.engine.plain}</SectionHeading>
    </Section>
  );
}
