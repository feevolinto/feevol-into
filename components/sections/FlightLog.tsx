import { Section, SectionHeading } from "@/components/layout/Section";
import { getSection } from "@/content/sections";

// Stub (FI-018). Dev B replaces it in FI-030 and owns it from then on. Keep the Section root
// and a heading that carries sectionHeadingProps("flightLog").
export function FlightLog() {
  return (
    <Section sectionKey="flightLog" className="min-h-svh">
      <SectionHeading sectionKey="flightLog">{getSection("flightLog").plainLabel}</SectionHeading>
    </Section>
  );
}
