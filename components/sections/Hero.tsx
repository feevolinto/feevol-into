import { Section, SectionHeading } from "@/components/layout/Section";
import { shell } from "@/content/sections";

// Stub (FI-018). Dev A replaces it in FI-020 and owns it from then on. Keep the Section root
// and an <h1> that carries sectionHeadingProps("hero").
export function Hero() {
  return (
    <Section sectionKey="hero" className="min-h-svh">
      <SectionHeading sectionKey="hero" as="h1">
        {shell.name}
      </SectionHeading>
    </Section>
  );
}
