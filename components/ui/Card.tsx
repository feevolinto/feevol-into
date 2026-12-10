import type { ElementType, HTMLAttributes, ReactNode } from "react";

/**
 * Card (FI-014): surface background, 16px radius, the one soft shadow, and a
 * hairline border so its edge still reads in the night theme.
 *
 * `interactive` makes it lift 2px on hover and when something inside has focus
 * (transform only). For a card that is clickable as a whole with one link, put
 * `cardLinkClassName` on that link: its hit area covers the whole card, and the
 * rest of the card stays plain text for screen readers.
 *
 *   <Card as="article" interactive className="overflow-hidden">
 *     <PhotoSlot … />
 *     <div className="p-6">
 *       <h3>{title}</h3>
 *       <Link href={href} className={cardLinkClassName}>{linkText}</Link>
 *     </div>
 *   </Card>
 *
 * Focus (D-037): while that link has keyboard focus, the ring is drawn on the
 * Card element itself, not on the link. An element's own outline and box-shadow
 * are not clipped by its own `overflow`, so the ring stays visible when the card
 * clips its content with `overflow-hidden` for a flush cover photo. The card's
 * soft shadow is kept under the ring.
 *
 * Padding is the caller's choice, since a card with a cover photo wants the photo
 * flush to its edge.
 */

type CardElement = "div" | "article" | "section" | "li";

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  as?: CardElement;
  interactive?: boolean;
  children: ReactNode;
}

const BASE = "rounded-card border border-border bg-surface text-ink shadow-card";

/** The site focus ring (2px amber, 2px offset, dark backing) plus the card's own soft shadow. */
const LINK_FOCUS =
  "has-[.card-link:focus-visible]:outline-2 has-[.card-link:focus-visible]:outline-offset-2 " +
  "has-[.card-link:focus-visible]:outline-accent " +
  "has-[.card-link:focus-visible]:shadow-[0_0_0_2px_var(--focus-backing),0_0.5rem_1.5rem_-0.5rem_var(--shadow-soft)]";

const INTERACTIVE = `relative transition-transform duration-base ease-standard hover:-translate-y-0.5 focus-within:-translate-y-0.5 ${LINK_FOCUS}`;

/**
 * For the single link of an interactive Card: stretches its hit area over the
 * whole card and hands its focus ring to the Card (see above). `card-link` is the
 * marker the Card looks for; it has no styles of its own.
 */
export const cardLinkClassName =
  "card-link after:absolute after:inset-0 focus-visible:shadow-none focus-visible:outline-none";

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
