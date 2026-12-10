import type { ElementType, HTMLAttributes, ReactNode } from "react";

/**
 * Card (FI-014): surface background, 16px radius, the one soft shadow, and a
 * hairline border so its edge still reads in the night theme.
 *
 * `interactive` makes it lift 2px on hover and when something inside has focus
 * (transform only). For a card that is clickable as a whole with one link, put
 * `cardLinkClassName` on that link: its hit area and its focus ring then cover the
 * whole card, and the rest of the card stays plain text for screen readers.
 *
 *   <Card as="article" interactive className="p-6">
 *     <h3>{title}</h3>
 *     <Link href={href} className={cardLinkClassName}>{linkText}</Link>
 *   </Card>
 *
 * Padding is the caller's choice (`className="p-6"`), since a card with a cover
 * photo wants the photo flush to its edge. Use `overflow-hidden` for that.
 */

type CardElement = "div" | "article" | "section" | "li";

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  as?: CardElement;
  interactive?: boolean;
  children: ReactNode;
}

const BASE = "rounded-card border border-border bg-surface text-ink shadow-card";

const INTERACTIVE =
  "relative transition-transform duration-base ease-standard hover:-translate-y-0.5 focus-within:-translate-y-0.5";

/** For the single link of an interactive Card: stretches it over the whole card. */
export const cardLinkClassName =
  "after:absolute after:inset-0 after:rounded-card focus-visible:shadow-none focus-visible:outline-none focus-visible:after:focus-ring";

export function Card({ as = "div", interactive = false, className, children, ...rest }: CardProps) {
  // Every allowed element takes plain HTML attributes, so one loose type is enough.
  const Element: ElementType = as;
  return (
    <Element
      className={[BASE, interactive && INTERACTIVE, className].filter(Boolean).join(" ")}
      {...rest}
    >
      {children}
    </Element>
  );
}
