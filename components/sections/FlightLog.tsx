import { Section, SectionHeading } from "@/components/layout/Section";
import { site } from "@/content/site";

// Stub (FI-018). Dev B replaces it in FI-030 and owns it from then on. Keep the Section root
// and a heading that carries sectionHeadingProps("work").
export function FlightLog() {
  return (
    <Section sectionKey="work" className="min-h-svh">
      <SectionHeading sectionKey="work">{site.sections.work.plain}</SectionHeading>
    </Section>
  );
}
