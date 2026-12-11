import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { PhotoSlot } from "@/components/ui/PhotoSlot";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { site } from "@/content/site";
import { renderMdx, type Project } from "@/lib/content";
import { copy, isTodo } from "@/lib/content/todo";

import { CaseSection } from "./CaseSection";
import { FlightDataStrip } from "./FlightDataStrip";
import { Gallery } from "./Gallery";
import { caseStudyComponents } from "./mdx-components";
import { ProjectNav } from "./ProjectNav";
import { CASE_STUDY_TITLE_ID } from "./section-contract";

type CaseStudyProps = {
  project: Project;
  previous: Project | null;
  next: Project | null;
};

/** A link that can be used: a URL that is present and is not a `TODO(feevol)` note. */
function realLink(value: string | null): string | null {
  return value === null || isTodo(value) ? null : value;
}

/**
 * The case study template (FI-031): the top (title, mission, flight data strip, repo and
 * demo buttons, cover photo), the five body sections, the gallery and the bottom links.
 *
 * It renders no `<main>`: the layout owns it (ruling D-031). A body section whose content
 * is all unconfirmed comes back from `renderMdx` as `null` in production and is skipped,
 * heading included.
 */
export async function CaseStudy({ project, previous, next }: CaseStudyProps) {
  const labels = site.caseStudy;
  const home = project.section === "about" ? site.sections.about : site.sections.work;
  const mission = copy(project.mission);
  const repo = realLink(project.repo);
  const demo = realLink(project.demo);

  const sections = await Promise.all(
    project.sections.map(async (section) => ({
      id: section.id,
      body: await renderMdx(section.source, caseStudyComponents),
    })),
  );

  return (
    <Container>
      <article>
        <header className="flex flex-col gap-8 pt-16 pb-12 lg:pt-24 lg:pb-16">
          <SectionHeader
            as="h1"
            eyebrow={home.aviation}
            label={home.plain}
            title={project.title}
            intro={mission ?? undefined}
            id={CASE_STUDY_TITLE_ID}
            tabIndex={-1}
          />
          <FlightDataStrip project={project} />
          {repo !== null || demo !== null ? (
            <div className="flex flex-wrap gap-3">
              {demo === null ? null : <Button href={demo}>{labels.links.demo}</Button>}
              {repo === null ? null : (
                <Button href={repo} variant="secondary">
                  {labels.links.repo}
                </Button>
              )}
            </div>
          ) : null}
          {/* Capped at 960px (10 of 12 columns) so the first section starts above the fold. */}
          <div className="max-w-240" data-case-study-cover="">
            <PhotoSlot
              id={project.cover}
              label={`${project.title} ${labels.photos.cover}`}
              sizes="(min-width: 64rem) 60rem, 100vw"
              priority
              className="rounded-card"
            />
          </div>
        </header>

        {sections.map((section) =>
          section.body === null ? null : (
            <CaseSection key={section.id} id={section.id}>
              {section.body}
            </CaseSection>
          ),
        )}

        <Gallery project={project} />
      </article>
      <ProjectNav project={project} previous={previous} next={next} />
    </Container>
  );
}
