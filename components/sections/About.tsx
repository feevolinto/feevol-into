import { Section } from "@/components/layout/Section";
import { sectionHeadingProps } from "@/components/layout/section-contract";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PhotoSlot } from "@/components/ui/PhotoSlot";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { site } from "@/content/site";
import { getProjectBySlug } from "@/lib/content";
import { copy, copyList, showTodos, todoKind } from "@/lib/content/todo";
import { listPhotoFiles } from "@/lib/photo-files";
import { findPhotoFile } from "@/lib/photos";

import { AboutStatValue } from "./AboutStatValue";

/**
 * Splits "Nominee, Community Builder — Davao Startup Week" at the dash into the
 * recognition and where it was given. A line without a dash is all title.
 */
export function splitRecognition(line: string): { title: string; detail: string | null } {
  const [title, ...rest] = line.split(" — ");
  if (title === undefined || rest.length === 0) return { title: line, detail: null };
  return { title, detail: rest.join(" — ") };
}

// About: Flight Deck (FI-043). Who Feevol is beyond the work: the bio, how he thinks in
// systems, the community numbers and photos, recognition, and the closing line.
export function About() {
  const section = site.sections.about;
  const { about, community } = site;

  const systemsThinking = copy(about.systemsThinking);
  const recognition = copyList(site.recognition);
  // The link appears once the community case study file exists (FI-034), never as a 404.
  const caseStudy = getProjectBySlug(about.communityCaseStudySlug);
  // The same rule PhotoSlot applies to an optional slot (D-030): it shows when the file
  // exists, or as a placeholder where gaps are shown.
  const showRecognitionPhoto = findPhotoFile("IMG-25", listPhotoFiles()) !== null || showTodos();

  return (
    <Section sectionKey="about">
      <SectionHeader
        eyebrow={section.aviation}
        label={section.plain}
        // The title is a draft until Feevol approves it; production falls back to the plain label.
        title={copy(about.title) ?? section.plain}
        {...sectionHeadingProps("about")}
      />

      <div className="mt-10 flex max-w-prose flex-col gap-5">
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

        <dl className="grid grid-cols-1 gap-4 min-[22.5rem]:grid-cols-2 lg:grid-cols-4">
          {community.stats.map((stat) => (
            <Card
              key={stat.label}
              as="div"
              className="flex flex-col-reverse justify-end gap-1 p-4 sm:p-6"
            >
              <dt className="text-ink-muted">{stat.label}</dt>
              <dd className="text-h2 font-semibold text-brand sm:text-h1">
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
        <div className="mt-16 flex flex-col gap-6" data-about="recognition">
          <h3>{about.recognitionHeading}</h3>
          {/* With the photo: the tiles stack beside it. Without it: the tiles share the row. */}
          <div
            className={showRecognitionPhoto ? "grid grid-cols-1 gap-4 md:grid-cols-3" : undefined}
          >
            <ul
              className={
                showRecognitionPhoto
                  ? "flex flex-col gap-4 md:col-span-2"
                  : "grid grid-cols-1 gap-4 md:grid-cols-2"
              }
            >
              {recognition.map((item) => {
                const { title, detail } = splitRecognition(item);
                return (
                  <Card
                    key={item}
                    as="li"
                    className="flex flex-1 flex-col justify-center gap-1 p-4 sm:p-6"
                  >
                    <span className="text-h3 font-semibold">{title}</span>
                    {detail === null ? null : <span className="text-ink-muted">{detail}</span>}
                  </Card>
                );
              })}
            </ul>
            <PhotoSlot
              id="IMG-25"
              ratio="4/3"
              label={about.photos["IMG-25"].label}
              alt={about.photos["IMG-25"].alt}
              className="rounded-card"
            />
          </div>
        </div>
      )}

      <p className="mt-16 text-h2 font-semibold text-brand">{about.closingLine}</p>
    </Section>
  );
}
