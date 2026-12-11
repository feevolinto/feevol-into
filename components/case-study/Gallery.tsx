import { PhotoSlot } from "@/components/ui/PhotoSlot";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { site } from "@/content/site";
import type { Project } from "@/lib/content";
import { copy, showTodos, todoKind } from "@/lib/content/todo";
import { listPhotoFiles } from "@/lib/photo-files";
import { findPhotoFile } from "@/lib/photos";

/**
 * Up to three gallery photos with captions (ruling D-027). Gallery photos are optional:
 * a slot with no file shows its placeholder where gaps show and nothing in production.
 * When no slot would show, the whole gallery is left out, heading included. A caption
 * that is still unconfirmed follows the same rule as any other copy.
 */
export function Gallery({ project }: { project: Project }) {
  const files = listPhotoFiles();
  const visible = project.gallery
    .slice(0, 3)
    .map((item, index) => ({ ...item, number: index + 1 }))
    .filter((item) => showTodos() || findPhotoFile(item.id, files) !== null);

  if (visible.length === 0) return null;

  const headingId = "gallery-heading";

  return (
    <section aria-labelledby={headingId} className="border-t border-border py-12 lg:py-16">
      {/* The same header as the five sections, without a number. */}
      <SectionHeader
        eyebrow={site.caseStudy.galleryLabel}
        title={site.caseStudy.galleryHeading}
        id={headingId}
      />
      <ul className="mt-6 grid list-none grid-cols-1 gap-6 p-0 md:grid-cols-3">
        {visible.map((item) => {
          const label = `${project.title} ${site.caseStudy.photos.gallery} ${item.number}`;
          const caption = copy(item.caption);
          return (
            <li key={item.id}>
              <figure>
                <PhotoSlot
                  id={item.id}
                  label={label}
                  alt={caption ?? label}
                  sizes="(min-width: 48rem) 33vw, 100vw"
                  className="rounded-card"
                />
                {caption === null ? null : (
                  <figcaption
                    data-todo={todoKind(item.caption)}
                    className="mt-3 text-mono text-ink-muted"
                  >
                    {caption}
                  </figcaption>
                )}
              </figure>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
