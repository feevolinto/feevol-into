/**
 * Unconfirmed copy: the one place that defines how `TODO(feevol)` values behave.
 *
 * Anything in `content/` that Feevol has not confirmed is written `TODO(feevol): what is
 * missing`. The spec requires that no such text renders in a production build, while
 * previews keep the gaps visible so they are easy to spot.
 *
 * The rule
 * - `isTodo(value)` is true for any string that contains `TODO(feevol)`.
 * - `showTodos()` says whether this build shows unconfirmed copy:
 *     1. `NEXT_PUBLIC_SHOW_TODOS=1` shows it, `NEXT_PUBLIC_SHOW_TODOS=0` hides it;
 *     2. otherwise a Vercel preview deploy (`NEXT_PUBLIC_VERCEL_ENV=preview`) shows it;
 *     3. otherwise `next dev` and the unit tests show it;
 *     4. otherwise (any production build, `next build`) it is hidden.
 * - `copy(value)` returns the string to render, or `null` when it must be left out.
 *   `copyList(values)` does the same for a list and drops the hidden entries.
 *
 * How to use it in a component
 *
 *   const paragraph = copy(site.about.systemsThinking);
 *   if (paragraph === null) return null;            // hidden in production
 *   return <p data-todo={isTodo(paragraph) || undefined}>{paragraph}</p>;
 *
 * A value that is not text for reading (a URL, an email address) must never be used while
 * it is a TODO, in any build: check `isTodo(site.links.email)` and render no link.
 *
 * This file has no imports, so Server and Client Components can both use it. Only
 * `NEXT_PUBLIC_` variables and `NODE_ENV` are read, so the server and the browser always
 * agree and hydration cannot mismatch.
 */

export const TODO_MARKER = "TODO(feevol)";

/** True when `value` is copy Feevol has not confirmed yet. Safe to call with anything. */
export function isTodo(value: unknown): value is string {
  return typeof value === "string" && value.includes(TODO_MARKER);
}

/** True when this build renders unconfirmed copy (previews, dev, tests). */
export function showTodos(): boolean {
  const override = process.env.NEXT_PUBLIC_SHOW_TODOS;
  if (override === "1" || override === "true") return true;
  if (override === "0" || override === "false") return false;
  if (process.env.NEXT_PUBLIC_VERCEL_ENV === "preview") return true;
  return process.env.NODE_ENV !== "production";
}

/**
 * The text to render for a piece of copy, or `null` when it must be left out:
 * a missing value always, and a `TODO(feevol)` value in a production build.
 */
export function copy(value: string | null | undefined): string | null {
  if (value === null || value === undefined) return null;
  if (isTodo(value) && !showTodos()) return null;
  return value;
}

/** `copy()` for a list: keeps the order and drops the entries that must be left out. */
export function copyList(values: readonly (string | null | undefined)[]): string[] {
  return values.map(copy).filter((value): value is string => value !== null);
}

/** True when any string inside `value` (nested objects and arrays included) is a TODO. */
export function hasTodo(value: unknown): boolean {
  if (typeof value === "string") return isTodo(value);
  if (Array.isArray(value)) return value.some(hasTodo);
  if (value !== null && typeof value === "object") return Object.values(value).some(hasTodo);
  return false;
}
