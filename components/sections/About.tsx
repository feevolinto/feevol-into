import { Section } from "@/components/layout/Section";
import { sectionHeadingProps } from "@/components/layout/section-contract";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PhotoSlot } from "@/components/ui/PhotoSlot";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { site } from "@/content/site";
import { getProjectBySlug } from "@/lib/content";
import { copy, copyList, todoKind } from "@/lib/content/todo";

import { AboutStatValue } from "./AboutStatValue";

// About: Flight Deck (FI-043). Who Feevol is beyond the work: the bio, how he thinks in
// systems, the community numbers and photos, recognition, and the closing line.
export function About() {
  const section = site.sections.about;
  const { about, community } = site;

  const systemsThinking = copy(about.systemsThinking);
  const recognition = copyList(site.recognition);
  // The link appears once the community case study file exists (FI-034), never as a 404.
  const caseStudy = getProjectBySlug(about.communityCaseStudySlug);

  return (
    <Section sectionKey="about">
      <SectionHeader
        eyebrow={section.aviation}
        label={section.plain}
        // The title is a draft until Feevol approves it; production falls back to the plain label.
        title={copy(about.title) ?? section.plain}
        {...sectionHeadingProps("about")}
      />

      <div className="mt-10 flex max-w-[65ch] flex-col gap-5">
        <p>{site.bio}</p>
        {systemsThinking === null ? null : (
          <p data-todo={todoKind(about.systemsThinking)}>{systemsThinking}</p>
        )}
      </div>

      <div className="mt-16 flex flex-col gap-8" data-about="community">
        <div className="flex flex-col gap-2">
          <h3>{about.communityHeading}</h3>
          <p className="text-ink-muted">
            {community.role}, {community.group}
          </p>
        </div>

        <dl className="grid grid-cols-1 gap-4 min-[30rem]:grid-cols-2 lg:grid-cols-4">
          {community.stats.map((stat) => (
            <Card key={stat.label} as="div" className="flex flex-col-reverse justify-end gap-1 p-6">
              <dt className="text-ink-muted">{stat.label}</dt>
              <dd className="text-h1 text-brand tabular-nums">
                <AboutStatValue value={stat.value} />
              </dd>
            </Card>
          ))}
        </dl>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <PhotoSlot
            id="IMG-22"
            ratio="3/2"
            label={about.photos["IMG-22"].label}
            alt={about.photos["IMG-22"].alt}
            className="rounded-card"
          />
          <PhotoSlot
            id="IMG-23"
            ratio="3/2"
            label={about.photos["IMG-23"].label}
            alt={about.photos["IMG-23"].alt}
            className="rounded-card"
          />
        </div>

        {caseStudy === null ? null : (
          <p>
            <Button href={`/work/${caseStudy.slug}`} variant="secondary">
              {about.communityCaseStudyLink}
            </Button>
          </p>
        )}
      </div>

      {recognition.length === 0 ? null : (
        <div
          className="mt-16 grid grid-cols-1 items-start gap-8 md:grid-cols-2"
          data-about="recognition"
        >
          <div className="flex flex-col gap-4">
            <h3>{about.recognitionHeading}</h3>
            <ul className="flex flex-col gap-2">
              {recognition.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <PhotoSlot
            id="IMG-25"
            ratio="4/3"
            label={about.photos["IMG-25"].label}
            alt={about.photos["IMG-25"].alt}
            className="rounded-card"
          />
        </div>
      )}

      <p className="mt-16 text-h2 font-semibold text-brand">{about.closingLine}</p>
    </Section>
  );
}
