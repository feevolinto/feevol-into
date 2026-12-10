import { site } from "@/content/site";

import { MAIN_ID } from "./section-contract";

/**
 * "Skip to content": hidden until it receives focus, then shown top left. It is the
 * first focusable element on every page; the intro's Skip button comes before it only
 * while the intro overlay is open (ruling D-011).
 *
 * `visually-hidden` applies only while the link is not focused, so no second utility
 * is needed to undo it. The focus ring comes from the global `:focus-visible` rule; the
 * link sets no box-shadow of its own, which would replace the ring's dark backing (D-028).
 */
export function SkipLink() {
  return (
    <a
      href={`#${MAIN_ID}`}
      className="fixed top-4 left-4 z-50 rounded-control bg-surface px-4 py-2 text-ink not-focus:visually-hidden"
    >
      {site.a11y.skipToContent}
    </a>
  );
}
