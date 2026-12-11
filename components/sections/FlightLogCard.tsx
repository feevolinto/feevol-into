import Link from "next/link";
import { Suspense } from "react";

import { Badge } from "@/components/ui/Badge";
import { Card, cardLinkClassName } from "@/components/ui/Card";
import { PhotoSlot } from "@/components/ui/PhotoSlot";
import { site } from "@/content/site";
import type { Project } from "@/lib/content";
import { isProjectStatus } from "@/lib/content/schemas";
import { copy, copyList, isTodo, todoKind } from "@/lib/content/todo";
import { isPhotoId } from "@/lib/photos";

/** A card shows at most this many stack badges. */
const MAX_STACK_BADGES = 4;

type FlightLogCardProps = {
  project: Project;
  /** The first card: full width, with the cover beside the text from `md` up. */
  featured?: boolean;
};

/**
 * One project card in the Flight Log, built only from the project's frontmatter: cover
 * (16:10), title, one-line mission, up to four stack badges, the status badge and the
 * "Read case study" link.
 *
 * The whole card is clickable through that one link (`cardLinkClassName` stretches its
 * hit area over the card, and the Card draws the focus ring, ruling D-037). Everything
 * else stays plain text. The link's accessible name ends with the project title, so the
 * five links do not all read the same.
 *
 * Unconfirmed values follow the one rule: a mission or stack entry that is still a
 * `TODO(feevol)` is left out in production, and the status badge shows only for a real
 * status.
 */
export function FlightLogCard({ project, featured = false }: FlightLogCardProps) {
  const mission = copy(project.mission);
  const stack = project.stack.filter((item) => !isTodo(item)).slice(0, MAX_STACK_BADGES);
  // An unconfirmed entry is a sentence, not a technology: where gaps show it renders as a
  // note under the badges, never as a badge.
  const stackNotes = copyList(project.stack.filter((item) => isTodo(item)));
  const status = isProjectStatus(project.status) ? project.status : null;
  const titleId = `work-card-${project.slug}`;

  return (
    <Card
      as="li"
      interactive
      className={[
        "flex flex-col overflow-hidden",
        featured && "md:col-span-2 md:grid md:grid-cols-2",
      ]
        .filter(Boolean)
        .join(" ")}
      data-project={project.slug}
    >
      {/* PhotoSlot is an async Server Component. The build waits for it, so the prerendered
          HTML always holds the photo or its placeholder. The boundary only matters to
          synchronous renderers (the page shell's unit tests), which cannot wait and would
          otherwise fail on the whole home page. */}
      <Suspense fallback={null}>
        {isPhotoId(project.cover) ? (
          <PhotoSlot
            id={project.cover}
            ratio="16/10"
            label={`${project.title} ${site.flightLog.coverLabel}`}
            sizes={featured ? "(min-width: 48rem) 50vw, 100vw" : "(min-width: 48rem) 40vw, 100vw"}
          />
        ) : null}
      </Suspense>
      <div className="flex flex-1 flex-col gap-4 p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h3 id={titleId} className={featured ? "text-h2" : undefined}>
            {project.title}
          </h3>
          {status === null ? null : <Badge status={status} />}
        </div>
        {mission === null ? null : (
          <p data-todo={todoKind(project.mission)} className="text-ink-muted">
            {mission}
          </p>
        )}
        {stack.length === 0 ? null : (
          <ul className="flex list-none flex-wrap gap-2 p-0">
            {stack.map((item) => (
              <li key={item}>
                <Badge>{item}</Badge>
              </li>
            ))}
          </ul>
        )}
        {stackNotes.map((note) => (
          <p key={note} data-todo="gap" className="text-mono text-ink-muted">
            {note}
          </p>
        ))}
        <p className="mt-auto pt-2">
          <Link
            href={`/work/${project.slug}`}
            aria-describedby={titleId}
            className={`${cardLinkClassName} font-semibold`}
          >
            {site.flightLog.cardLink}
          </Link>
        </p>
      </div>
    </Card>
  );
}
