import Link from "next/link";

import { Button } from "@/components/ui/Button";
import { site } from "@/content/site";
import type { Project } from "@/lib/content";

type ProjectNavProps = {
  project: Project;
  previous: Project | null;
  next: Project | null;
};

/**
 * The links at the bottom of a case study (ruling D-018). A Flight Log project links to
 * the previous and next project and back to the Flight Log. The community case study has
 * no previous or next and links back to About, where it is listed.
 */
export function ProjectNav({ project, previous, next }: ProjectNavProps) {
  const copy = site.caseStudy;
  const back =
    project.section === "about"
      ? { href: `/#${site.sections.about.id}`, label: copy.backToAbout }
      : { href: `/#${site.sections.work.id}`, label: copy.backToFlightLog };

  const neighbours = [
    { project: previous, label: copy.nav.previous, rel: "prev", align: "" },
    { project: next, label: copy.nav.next, rel: "next", align: "sm:text-right sm:items-end" },
  ];

  return (
    <nav aria-label={copy.nav.label} className="border-t border-border py-12 lg:py-16">
      {previous !== null || next !== null ? (
        <ul className="mb-10 grid list-none grid-cols-1 gap-6 p-0 sm:grid-cols-2">
          {neighbours.map(({ project: neighbour, label, rel, align }) => (
            <li key={rel} className={`flex flex-col gap-1 ${align}`}>
              {neighbour === null ? null : (
                <>
                  <span className="label-mono text-ink-muted">{label}</span>
                  <Link href={`/work/${neighbour.slug}`} rel={rel} className="text-h3 font-medium">
                    {neighbour.title}
                  </Link>
                </>
              )}
            </li>
          ))}
        </ul>
      ) : null}
      <Button href={back.href} variant="secondary">
        {back.label}
      </Button>
    </nav>
  );
}
