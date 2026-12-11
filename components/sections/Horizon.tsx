import { Section } from "@/components/layout/Section";
import { sectionHeadingProps } from "@/components/layout/section-contract";
import { Button } from "@/components/ui/Button";
import { Card, cardLinkClassName } from "@/components/ui/Card";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { site } from "@/content/site";
import { copy, isTodo, todoKind } from "@/lib/content/todo";
import { HORIZON_VIEWBOX, HorizonScene } from "@/illustrations/HorizonScene";

/** A `mailto:` link with the subject pre-filled and encoded ("Hiring: " → "Hiring%3A%20"). */
export function mailtoHref(email: string, subject?: string): string {
  return subject === undefined
    ? `mailto:${email}`
    : `mailto:${email}?subject=${encodeURIComponent(subject)}`;
}

type LinkKey = keyof typeof site.horizon.linkLabels;

/** GitHub, LinkedIn and email, in that order. A value that is still a TODO renders no link. */
export function horizonLinks(links: {
  github: string;
  linkedin: string;
  email: string;
}): { key: LinkKey; href: string; label: string }[] {
  const labels = site.horizon.linkLabels;
  const all = [
    { key: "github", raw: links.github, href: links.github },
    { key: "linkedin", raw: links.linkedin, href: links.linkedin },
    { key: "email", raw: links.email, href: mailtoHref(links.email) },
  ] as const;
  return all
    .filter((link) => link.raw !== "" && !isTodo(link.raw))
    .map(({ key, href }) => ({ key, href, label: labels[key] }));
}

/**
 * Where the HorizonScene is calm sky only: above y = 478 of its 810-unit viewBox
 * (illustrations/README.md). Everything in this section stays above that line, so the
 * hills, the runway and its vanishing point, where the runway plane takes off, stay clear.
 */
const CALM_SKY_Y = 478;

/**
 * The scene's box: full width, anchored to the section's bottom, never wider than the
 * scene's own 16:9 (so it is always scaled by its height) and at least 30rem tall, so a
 * phone still sees the tower, the sun and the runway rather than a close-up of the runway.
 */
const SCENE_HEIGHT = `max(${((HORIZON_VIEWBOX.height / HORIZON_VIEWBOX.width) * 100).toFixed(2)}vw, 30rem)`;

/**
 * The space kept under the content: the part of the scene below its calm line, less the
 * section's own bottom padding, plus 3rem of air. The content therefore always ends above the hills.
 */
const CLEARANCE = `calc(${SCENE_HEIGHT} * ${((HORIZON_VIEWBOX.height - CALM_SKY_Y) / HORIZON_VIEWBOX.height).toFixed(4)} - var(--space-section) + 3rem)`;

/**
 * Behind the section: the scene at the bottom and the flat top of its sky above it. The SVG
 * may paint outside its box (`overflow-visible`), so the sky gradient continues upwards
 * into the `--sky-top` fill with no seam; the wrapper clips anything past the section.
 */
function HorizonBackdrop() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-sky-top">
      <div className="absolute inset-x-0 bottom-0" style={{ height: SCENE_HEIGHT }}>
        <HorizonScene className="size-full overflow-visible" />
      </div>
    </div>
  );
}

/** A small envelope, drawn in the card's brand colour. Decorative. */
function Envelope() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 text-brand" aria-hidden="true" focusable="false">
      <rect
        x="3"
        y="5"
        width="18"
        height="14"
        rx="2"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M4 7l8 6 8-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Horizon: What's next (FI-044). The motto at display size over the horizon, where the
// runway plane takes off, then three ways to get in touch and the profile links.
export function Horizon() {
  const section = site.sections.horizon;
  const { horizon, links } = site;

  const contactIntro = copy(horizon.contactIntro);
  // The contact cards are `mailto:` links, so they need a confirmed address (D-030).
  const email = isTodo(links.email) || links.email === "" ? null : links.email;
  const profileLinks = horizonLinks(links);

  return (
    <Section sectionKey="horizon" background={<HorizonBackdrop />}>
      <div className="flex flex-col items-center gap-10 text-center">
        <SectionHeader
          eyebrow={section.aviation}
          label={section.plain}
          title={site.motto}
          className="items-center"
          // Display size: the motto is the page's closing line. `!` because SectionHeader
          // sets the h2 size itself and has no display option.
          headingProps={{ className: "text-display! max-w-4xl" }}
          {...sectionHeadingProps("horizon")}
        />

        {contactIntro === null ? null : (
          // Small text over the sky is `--ink` (D-029).
          <p className="max-w-prose text-ink" data-todo={todoKind(horizon.contactIntro)}>
            {contactIntro}
          </p>
        )}

        {email === null ? null : (
          <ul
            className="grid w-full list-none grid-cols-1 gap-4 p-0 text-left md:grid-cols-3"
            data-horizon="contact"
          >
            {horizon.contactPaths.map((path) => (
              <Card key={path.id} as="li" interactive className="flex flex-col gap-3 p-6">
                <Envelope />
                <h3>
                  <a
                    href={mailtoHref(email, path.subject)}
                    className={`${cardLinkClassName} no-underline`}
                  >
                    {path.label}
                  </a>
                </h3>
                <p className="label-mono tracking-normal text-ink-muted normal-case">
                  {path.subject.trim()} …
                </p>
              </Card>
            ))}
          </ul>
        )}

        {profileLinks.length === 0 ? null : (
          <ul className="flex list-none flex-wrap justify-center gap-3 p-0" data-horizon="links">
            {profileLinks.map((link) => (
              <li key={link.key}>
                <Button href={link.href} variant="secondary" size="sm">
                  {link.label}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {/* Keeps the hills, the runway and its vanishing point clear of content. */}
      <div aria-hidden="true" style={{ height: CLEARANCE }} data-horizon="clearance" />
    </Section>
  );
}
