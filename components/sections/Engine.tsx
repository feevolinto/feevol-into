import { Section } from "@/components/layout/Section";
import { sectionHeadingProps } from "@/components/layout/section-contract";
import { Card } from "@/components/ui/Card";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { site } from "@/content/site";
import { copy, todoKind } from "@/lib/content/todo";
import { JetEngine } from "@/illustrations/JetEngine";

/** "01", "02"…: the readout number of a tile or step. Formatting, not copy. */
export function stepNumber(index: number): string {
  return String(index + 1).padStart(2, "0");
}

/** Gauge tick angles in degrees, from the dial's lower left round to its lower right. */
const TICKS = [-120, -80, -40, 0, 40, 80, 120];

/**
 * The dial on each stack tile: a bezel, seven ticks and a needle held upright. It is the
 * same on every tile on purpose, so it reads as an instrument and claims no level.
 */
function EngineGauge() {
  return (
    <svg viewBox="0 0 48 48" className="size-12 shrink-0" aria-hidden="true" focusable="false">
      <circle cx="24" cy="24" r="22" fill="var(--surface-muted)" />
      <circle cx="24" cy="24" r="22" fill="none" stroke="var(--border)" strokeWidth="2" />
      {TICKS.map((angle) => (
        <line
          key={angle}
          x1="24"
          y1="6"
          x2="24"
          y2={angle === 0 ? 12 : 10}
          stroke="var(--ink-muted)"
          strokeWidth="2"
          strokeLinecap="round"
          transform={`rotate(${angle} 24 24)`}
        />
      ))}
      <line
        x1="24"
        y1="27"
        x2="24"
        y2="11"
        stroke="var(--brand)"
        strokeWidth="3"
        strokeLinecap="round"
        transform="rotate(28 24 24)"
      />
      <circle cx="24" cy="24" r="3.5" fill="var(--brand)" />
    </svg>
  );
}

/** The four panel screws in the corners of a stack tile. */
function PanelScrews() {
  return (
    <>
      {["top-3 left-3", "top-3 right-3", "bottom-3 left-3", "bottom-3 right-3"].map((place) => (
        <span
          key={place}
          aria-hidden="true"
          className={`absolute ${place} size-1.5 rounded-full bg-border`}
        />
      ))}
    </>
  );
}

// Engine: How I build (FI-041). The stack as four instrument tiles, how Feevol ships as a
// four-step strip, the working practices, and the cut-away jet engine.
export function Engine() {
  const section = site.sections.engine;
  const { engine } = site;

  const intro = copy(engine.intro);
  const practices = engine.practices
    .map((raw: string) => ({ raw, text: copy(raw) }))
    .filter((practice): practice is { raw: string; text: string } => practice.text !== null);

  return (
    <Section sectionKey="engine">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <SectionHeader
            eyebrow={section.aviation}
            label={section.plain}
            // The title is a draft until Feevol approves it; production falls back to the plain label.
            title={copy(engine.title) ?? section.plain}
            {...sectionHeadingProps("engine")}
          />
          {/* Rendered here, not through SectionHeader's `intro` prop, until the measure
              utility from D-051 lands (the prop still writes `max-w-[60ch]`). */}
          {intro === null ? null : (
            <p className="mt-3 max-w-prose text-ink-muted" data-todo={todoKind(engine.intro)}>
              {intro}
            </p>
          )}
        </div>
        <JetEngine className="mx-auto w-full max-w-xl" />
      </div>

      <div className="mt-16 flex flex-col gap-6" data-engine="stack">
        <h3>{engine.stackHeading}</h3>
        <ul className="grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 xl:grid-cols-4">
          {engine.stackUses.map((tool, index) => {
            const use = copy(tool.use);
            return (
              <Card key={tool.name} as="li" className="relative flex flex-col gap-3 p-6">
                <PanelScrews />
                <div className="flex items-center gap-4">
                  <EngineGauge />
                  <h4 className="flex-1">{tool.name}</h4>
                  <span aria-hidden="true" className="self-start label-mono text-ink-muted">
                    {stepNumber(index)}
                  </span>
                </div>
                {use === null ? null : (
                  <p className="text-ink-muted" data-todo={todoKind(tool.use)}>
                    {use}
                  </p>
                )}
              </Card>
            );
          })}
        </ul>
      </div>

      <div className="mt-16 flex flex-col gap-6" data-engine="ship">
        <h3>{engine.shipHeading}</h3>
        <ol className="grid list-none grid-cols-1 gap-6 p-0 md:grid-cols-4 md:gap-4">
          {engine.shipSteps.map((step, index) => {
            const last = index === engine.shipSteps.length - 1;
            return (
              <li
                key={step}
                className="relative flex items-center gap-4 md:flex-col md:items-start"
              >
                {last ? null : (
                  // The line to the next step: down on a phone, across from `md` up.
                  <span
                    aria-hidden="true"
                    className="absolute top-10 -bottom-6 left-5 w-0.5 -translate-x-1/2 bg-border md:top-5 md:-right-4 md:bottom-auto md:left-10 md:h-0.5 md:w-auto md:translate-x-0 md:-translate-y-1/2"
                  />
                )}
                <span
                  aria-hidden="true"
                  className={[
                    "relative flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-brand label-mono tracking-normal",
                    last ? "bg-brand text-on-brand" : "bg-surface text-brand",
                  ].join(" ")}
                >
                  {stepNumber(index)}
                </span>
                <span className="text-h3 font-semibold text-ink">{step}</span>
              </li>
            );
          })}
        </ol>
      </div>

      {practices.length === 0 ? null : (
        <div className="mt-16 flex flex-col gap-6" data-engine="practices">
          <h3>{engine.practicesHeading}</h3>
          <ul className="grid list-none grid-cols-1 gap-x-8 gap-y-4 p-0 md:grid-cols-2">
            {practices.map((practice) => (
              <li
                key={practice.raw}
                className="border-t border-border pt-4 text-ink"
                data-todo={todoKind(practice.raw)}
              >
                {practice.text}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Section>
  );
}
