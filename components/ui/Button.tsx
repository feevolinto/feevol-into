import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

/**
 * Button (FI-014). One look for buttons and for links that act as buttons.
 *
 * - With `href` it renders a link: `next/link` for site paths ("/work/frizko"),
 *   a plain <a> for anything else ("#work", "mailto:", "https://").
 * - Without `href` it renders a <button type="button">.
 * - `secondary` has a surface fill, so its label stays readable on any backdrop
 *   (sky gradients, illustrations). `ghost` has no fill: use it on `--surface`
 *   and `--surface-muted` only.
 * - The label is `children`; the component holds no copy.
 * - The focus ring is the site-wide one (2px amber, 2px offset).
 */

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "md" | "sm";

interface ButtonOwnProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
}

type ButtonAsButton = ButtonOwnProps &
  Omit<ComponentPropsWithoutRef<"button">, keyof ButtonOwnProps | "href"> & { href?: undefined };

type ButtonAsLink = ButtonOwnProps &
  Omit<ComponentPropsWithoutRef<"a">, keyof ButtonOwnProps | "href"> & { href: string };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-control border-2 font-sans font-semibold no-underline " +
  "transition-[translate,opacity] duration-fast ease-standard hover:-translate-y-0.5 active:translate-y-0 " +
  "disabled:pointer-events-none disabled:opacity-50";

const SIZES: Record<ButtonSize, string> = {
  md: "min-h-11 px-5 text-body",
  sm: "min-h-9 px-4 text-mono",
};

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "border-brand bg-brand text-on-brand",
  secondary: "border-brand bg-surface text-brand",
  ghost: "border-transparent bg-transparent text-brand hover:bg-surface-muted",
};

export function buttonClassName(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string,
): string {
  return [BASE, SIZES[size], VARIANTS[variant], className].filter(Boolean).join(" ");
}

export function Button(props: ButtonProps) {
  if (props.href !== undefined) {
    const { variant, size, className, children, href, ...rest } = props;
    const classes = buttonClassName(variant, size, className);
    if (href.startsWith("/")) {
      return (
        <Link href={href} className={classes} {...rest}>
          {children}
        </Link>
      );
    }
    return (
      <a href={href} className={classes} {...rest}>
        {children}
      </a>
    );
  }

  const { variant, size, className, children, href: _href, type = "button", ...rest } = props;
  void _href;
  return (
    <button type={type} className={buttonClassName(variant, size, className)} {...rest}>
      {children}
    </button>
  );
}
