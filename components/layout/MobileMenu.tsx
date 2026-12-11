"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export type MenuLink = {
  href: string;
  label: string;
  /** The aviation label shown above the link in the sheet, e.g. "FLIGHT LOG". */
  eyebrow?: string;
};

export type MenuFooterLink = { key: string; href: string; label: string };

type MobileMenuProps = {
  links: readonly MenuLink[];
  /** The profile and email links shown at the bottom of the sheet. */
  footerLinks?: readonly MenuFooterLink[];
  /** Accessible names, from `site.a11y`. */
  openLabel: string;
  closeLabel: string;
  navLabel: string;
  footerNavLabel?: string;
  /** The FVLNT badge, so the sheet keeps the header's left side. */
  brand?: ReactNode;
  /** The theme toggle, so the sheet keeps the header's right side. */
  toggle?: ReactNode;
  className?: string;
};

/** From this width up the header shows its links and the menu button is hidden (Tailwind `lg`). */
export const DESKTOP_QUERY = "(min-width: 64rem)";

const ICON_BUTTON =
  "inline-flex size-11 items-center justify-center rounded-control text-ink hover:bg-surface-muted";

/**
 * The menu button and its full-screen sheet (FI-040), shown below 1024px.
 *
 * The sheet is a native modal `<dialog>`. The browser then does what the spec asks
 * for: focus stays inside the sheet, the page behind it is inert, Esc closes it, and
 * focus returns to the menu button. The extras are wrapping Tab at both ends, and
 * closing the sheet when the viewport grows to the desktop layout: there the button
 * and the sheet are hidden, and an open modal would leave the page inert.
 */
export function MobileMenu({
  links,
  footerLinks = [],
  openLabel,
  closeLabel,
  navLabel,
  footerNavLabel,
  brand,
  toggle,
  className,
}: MobileMenuProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  const show = () => {
    dialog.current?.showModal();
    setOpen(true);
    // The page behind a full-screen sheet must not scroll.
    document.documentElement.style.overflow = "hidden";
  };
  const close = () => dialog.current?.close();
  // Runs for every way of closing: the close button, a link, Esc, or the viewport growing.
  const onClose = () => {
    setOpen(false);
    document.documentElement.style.overflow = "";
  };

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const desktop = window.matchMedia(DESKTOP_QUERY);
    const onChange = (event: { matches: boolean }) => {
      if (event.matches && dialog.current?.open) dialog.current.close();
    };
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, []);

  // A modal dialog keeps focus off the page, but Tab can still leave for the browser's
  // own controls. Wrapping at both ends keeps it inside the sheet.
  const onKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key !== "Tab") return;
    const items = event.currentTarget.querySelectorAll<HTMLElement>("a[href], button");
    const first = items[0];
    const last = items[items.length - 1];
    if (first === undefined || last === undefined) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <div className={className}>
      <button
        type="button"
        aria-label={openLabel}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={show}
        className={ICON_BUTTON}
      >
        <svg
          className="size-6"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>

      <dialog
        ref={dialog}
        aria-label={navLabel}
        onClose={onClose}
        onKeyDown={onKeyDown}
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-surface text-ink backdrop:bg-surface"
      >
        <div className="flex min-h-full flex-col">
          {/* The same row as the header: badge on the left, toggle and close on the right. */}
          <div className="page-container flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border">
            {/* A click on the badge follows its link and closes the sheet. */}
            <div onClick={close}>{brand}</div>
            <div className="flex items-center gap-2">
              {toggle}
              <button type="button" aria-label={closeLabel} onClick={close} className={ICON_BUTTON}>
                <svg
                  className="size-6"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
          </div>

          <nav aria-label={navLabel} className="page-container">
            <ul className="flex flex-col">
              {links.map((link) => (
                <li key={link.href} className="border-b border-border">
                  <Link
                    href={link.href}
                    onClick={close}
                    className="flex flex-col gap-1 py-4 text-ink no-underline hover:text-brand"
                  >
                    {link.eyebrow ? (
                      <span className="label-mono text-ink-muted">{link.eyebrow}</span>
                    ) : null}{" "}
                    <span className="text-h3 font-semibold">{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {footerLinks.length === 0 ? null : (
            <nav aria-label={footerNavLabel} className="page-container mt-auto py-6">
              <ul className="flex flex-wrap gap-x-6 gap-y-2">
                {footerLinks.map((link) => (
                  <li key={link.key}>
                    <a href={link.href} className="inline-flex min-h-11 items-center">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </dialog>
    </div>
  );
}
