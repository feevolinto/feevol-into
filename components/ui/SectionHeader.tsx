import type { ComponentPropsWithoutRef, ReactNode } from "react";

/**
 * SectionHeader (FI-014): the mono aviation label with the plain label beside it
 * ("FLIGHT LOG / Work"), then the heading, then an optional intro line.
 *
 *   <SectionHeader eyebrow="FLIGHT LOG" label="Work" title="…" intro="…"
 *                  id="work-heading" tabIndex={-1} />
 *
 * `id` and `tabIndex` go to the heading element, so the runway and the skip link
 * can move focus to it. `headingProps` passes anything else to the heading.
 * `as` picks the heading level (default h2); `size` picks the type size when it
 * should differ from the level. All text comes in as props.
 */

type HeadingLevel = "h1" | "h2" | "h3";

export interface SectionHeaderProps {
  /** The aviation label, shown in mono capitals: "FLIGHT LOG". */
  eyebrow: string;
  /** The plain label beside it: "Work". */
  label?: string;
  /** The heading text. */
  title: ReactNode;
  /** One line under the heading. */
  intro?: ReactNode;
  as?: HeadingLevel;
  size?: HeadingLevel;
  id?: string;
  tabIndex?: number;
  headingProps?: Omit<ComponentPropsWithoutRef<"h2">, "children" | "id" | "tabIndex">;
  className?: string;
}

const SIZE: Record<HeadingLevel, string> = { h1: "text-h1", h2: "text-h2", h3: "text-h3" };

export function SectionHeader({
  eyebrow,
  label,
  title,
  intro,
  as: Heading = "h2",
  size,
  id,
  tabIndex,
  headingProps,
  className,
}: SectionHeaderProps) {
  const { className: headingClassName, ...restHeadingProps } = headingProps ?? {};
  return (
    <header className={["flex flex-col gap-3", className].filter(Boolean).join(" ")}>
      <p className="flex flex-wrap items-baseline gap-x-2 label-mono text-ink-muted">
        <span>{eyebrow}</span>
        {label ? (
          <>
            <span aria-hidden="true">/</span>
            <span className="font-sans tracking-normal text-ink normal-case">{label}</span>
          </>
        ) : null}
      </p>
      <Heading
        {...restHeadingProps}
        id={id}
        tabIndex={tabIndex}
        className={[SIZE[size ?? Heading], headingClassName].filter(Boolean).join(" ")}
      >
        {title}
      </Heading>
      {intro ? <p className="max-w-[60ch] text-ink-muted">{intro}</p> : null}
    </header>
  );
}
