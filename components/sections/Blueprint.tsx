import { Section } from "@/components/layout/Section";
import { sectionHeadingProps } from "@/components/layout/section-contract";
import { Card } from "@/components/ui/Card";
import { PhotoSlot } from "@/components/ui/PhotoSlot";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { site } from "@/content/site";
import { copy, showTodos, todoKind } from "@/lib/content/todo";
import { listPhotoFiles } from "@/lib/photo-files";
import { findPhotoFile } from "@/lib/photos";
import { BlueprintGrid } from "@/illustrations/BlueprintGrid";

/** "01", "02"…: the number of a principle or a process step. Formatting, not copy. */
export function blueprintNumber(index: number): string {
  return String(index + 1).padStart(2, "0");
}

// Blueprint: How I design (FI-042). Design principles, the five-step process, one
// before-and-after example, all on a faint drafting grid.
export function Blueprint() {
  const section = site.sections.blueprint;
  const { blueprint } = site;

  const intro = copy(blueprint.intro);
  const principles = blueprint.principles
    .map((raw: string) => ({ raw, text: copy(raw) }))
    .filter((principle): principle is { raw: string; text: string } => principle.text !== null);
  const caption = copy(blueprint.exampleCaption);
  // The same rule PhotoSlot applies to an optional slot (D-030): the example shows when
  // IMG-26 exists, or as a placeholder where gaps are shown. Its heading goes with it.
  const showExample = findPhotoFile("IMG-26", listPhotoFiles()) !== null || showTodos();

  return (
    <Section sectionKey="blueprint" background={<BlueprintGrid />}>
      <SectionHeader
        eyebrow={section.aviation}
        label={section.plain}
        // The title is a draft until Feevol approves it; production falls back to the plain label.
        title={copy(blueprint.title) ?? section.plain}
        {...sectionHeadingProps("blueprint")}
      />
      {/* Rendered here, not through SectionHeader's `intro` prop, until the measure
          utility from D-051 lands (the prop still writes `max-w-[60ch]`). */}
      {intro === null ? null : (
        <p className="mt-3 max-w-prose text-ink-muted" data-todo={todoKind(blueprint.intro)}>
          {intro}
        </p>
      )}

      {principles.length === 0 ? null : (
        <div className="mt-16 flex flex-col gap-6" data-blueprint="principles">
          <h3>{blueprint.principlesHeading}</h3>
          <ul className="grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 xl:grid-cols-4">
            {principles.map((principle, index) => (
              <Card
                key={principle.raw}
                as="li"
                className="flex flex-col gap-3 p-6"
                data-todo={todoKind(principle.raw)}
              >
                <span aria-hidden="true" className="label-mono text-brand">
                  {blueprintNumber(index)}
                </span>
                <span className="text-h3 font-semibold text-balance text-ink">
                  {principle.text}
                </span>
              </Card>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-16 flex flex-col gap-6" data-blueprint="process">
        <h3>{blueprint.processHeading}</h3>
        <ol className="grid list-none grid-cols-1 gap-6 p-0 md:grid-cols-5 md:gap-4">
          {blueprint.processSteps.map((step, index) => {
            const last = index === blueprint.processSteps.length - 1;
            return (
              <li
                key={step}
                className="relative flex items-center gap-4 md:flex-col md:items-start"
              >
                {last ? null : (
                  // The line to the next step: down on a phone, across from `md` up. Dashed,
                  // like a construction line on a drawing.
                  <span
                    aria-hidden="true"
                    className="absolute top-10 -bottom-6 left-5 w-0 -translate-x-1/2 border-l-2 border-dashed border-brand md:top-5 md:-right-4 md:bottom-auto md:left-10 md:h-0 md:w-auto md:translate-x-0 md:-translate-y-1/2 md:border-t-2 md:border-l-0"
                  />
                )}
                <span
                  aria-hidden="true"
                  className={[
                    "relative flex size-10 shrink-0 items-center justify-center rounded-control border-2 border-brand label-mono tracking-normal",
                    last ? "bg-brand text-on-brand" : "bg-surface text-brand",
                  ].join(" ")}
                >
                  {blueprintNumber(index)}
                </span>
                <span className="text-h3 font-semibold text-ink">{step}</span>
              </li>
            );
          })}
        </ol>
      </div>

      {showExample ? (
        <div className="mt-16 flex flex-col gap-6" data-blueprint="example">
          <h3>{blueprint.exampleHeading}</h3>
          <figure className="grid grid-cols-1 gap-3 lg:grid-cols-3 lg:items-end lg:gap-8">
            <PhotoSlot
              id="IMG-26"
              ratio="16/10"
              label={blueprint.examplePhoto.label}
              alt={blueprint.examplePhoto.alt}
              optional
              sizes="(min-width: 64rem) 50rem, 100vw"
              className="rounded-card border border-border lg:col-span-2"
            />
            {caption === null ? null : (
              <figcaption className="text-ink-muted" data-todo={todoKind(blueprint.exampleCaption)}>
                {caption}
              </figcaption>
            )}
          </figure>
        </div>
      ) : null}
    </Section>
  );
}
