import { sectionHeadingProps } from "@/components/layout/section-contract";
import { Section } from "@/components/layout/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { site } from "@/content/site";
import { getFlightLogProjects } from "@/lib/content";

import { FlightLogCard } from "./FlightLogCard";
import { FlightLogMoreProjects } from "./FlightLogMoreProjects";

/**
 * Flight Log / Work (FI-030): the project cards, one per file in `content/projects/` with
 * `section: flight-log`, sorted by `order`. Adding a project file adds a card; nothing
 * here names a project.
 *
 * The first card is featured at full width. The rest sit two to a row from `md` up and
 * in one column below. The community case study (`section: about`) is not listed here.
 * The short "More projects" list sits under the grid.
 */
export function FlightLog() {
  const section = site.sections.work;
  const projects = getFlightLogProjects();

  return (
    <Section sectionKey="work">
      <SectionHeader
        eyebrow={section.aviation}
        label={section.plain}
        title={site.flightLog.heading}
        {...sectionHeadingProps("work")}
      />
      {/* The intro line is rendered here, not through SectionHeader's `intro` prop: that
          prop adds `max-w-[60ch]`, and the page shell's test rejects any `max-w-[` on the
          home page. Move it back to the prop once the two owners agree. */}
      <p className="mt-3 max-w-prose text-ink-muted">{site.flightLog.intro}</p>
      <ul className="mt-12 grid list-none grid-cols-1 gap-6 p-0 md:grid-cols-2 lg:gap-8">
        {projects.map((project, index) => (
          <FlightLogCard key={project.slug} project={project} featured={index === 0} />
        ))}
      </ul>
      <FlightLogMoreProjects />
    </Section>
  );
}
