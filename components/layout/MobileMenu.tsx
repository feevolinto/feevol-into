"use client";

import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";

export type MenuLink = { href: string; label: string };

type MobileMenuProps = {
  links: readonly MenuLink[];
  /** Accessible names, from `site.a11y`. */
  openLabel: string;
  closeLabel: string;
  navLabel: string;
  className?: string;
};

/**
 * The menu button and its full-screen sheet (FI-040), shown below 1024px.
 *
 * The sheet is a native modal `<dialog>`. The browser then does what the spec asks
 * for: focus stays inside the sheet, the page behind it is inert, Esc closes it, and
 * focus returns to the menu button. The only extra is wrapping Tab at both ends.
 */
export function MobileMenu({ links, openLabel, closeLabel, navLabel, className }: MobileMenuProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  const show = () => {
    dialog.current?.showModal();
    setOpen(true);
    // The page behind a full-screen sheet must not scroll.
    document.documentElement.style.overflow = "hidden";
  };
  const close = () => dialog.current?.close();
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
  // Runs for every way of closing: the close button, a link, or Esc.
  const onClose = () => {
    setOpen(false);
    document.documentElement.style.overflow = "";
  };

  return (
    <div className={className}>
      <button
        type="button"
        aria-label={openLabel}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={show}
        className="inline-flex size-11 items-center justify-center rounded-control text-ink hover:bg-surface-muted"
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
        <div className="flex min-h-full flex-col gap-8 px-5 py-3">
          <div className="flex justify-end">
            <button
              type="button"
              aria-label={closeLabel}
              onClick={close}
              className="inline-flex size-11 items-center justify-center rounded-control text-ink hover:bg-surface-muted"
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
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <nav aria-label={navLabel}>
            <ul className="flex flex-col gap-2">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={close}
                    className="flex min-h-14 items-center text-h2 font-semibold text-ink no-underline hover:text-brand"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </dialog>
    </div>
  );
}
