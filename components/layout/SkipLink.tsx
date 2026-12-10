import { MAIN_ID, shell } from "@/content/sections";

/**
 * "Skip to content": hidden until it receives keyboard focus, then shown top left.
 * It is the first focusable element on every page (the intro's Skip button comes
 * before it only while the intro overlay is open).
 *
 * Colours use the spec's token names with system-colour fallbacks, so the link is
 * readable before FI-010 defines `--surface`, `--ink` and `--accent` (the focus ring).
 */
export function SkipLink() {
  return (
    <a
      href={`#${MAIN_ID}`}
      className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:bg-[var(--surface,Canvas)] focus:px-4 focus:py-2 focus:text-[var(--ink,CanvasText)] focus:outline-2 focus:outline-offset-2 focus:outline-[var(--accent,Highlight)]"
    >
      {shell.skipLink}
    </a>
  );
}
