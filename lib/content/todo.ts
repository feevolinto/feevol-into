/**
 * Unconfirmed copy: the one place that defines how `TODO(feevol)` values behave
 * (rulings D-030 and D-033).
 *
 * There are two kinds, and both start with `TODO(feevol)` so one search finds everything:
 *
 *   A gap, nobody has written it yet:     "TODO(feevol): what is missing"
 *   A draft, waiting for Feevol's reply:  "TODO(feevol) draft: the draft text itself"
 *
 * | Build                                        | Gap              | Draft                    |
 * | -------------------------------------------- | ---------------- | ------------------------ |
 * | Preview, dev, tests, NEXT_PUBLIC_SHOW_TODOS=1 | the note renders | the text, without prefix |
 * | Production                                   | hidden           | hidden                   |
 *
 * The helpers
 * - `isTodo(value)` is true for any string that contains `TODO(feevol)`: gaps and drafts.
 * - `isDraft(value)` is true for a string that starts with `TODO(feevol) draft:`.
 * - `showTodos()` says whether this build shows unconfirmed copy:
 *     1. `NEXT_PUBLIC_SHOW_TODOS=1` shows it, `NEXT_PUBLIC_SHOW_TODOS=0` hides it;
 *     2. otherwise a Vercel preview deploy (`NEXT_PUBLIC_VERCEL_ENV=preview`) shows it;
 *     3. otherwise `next dev` and the unit tests show it;
 *     4. otherwise (any production build, `next build`) it is hidden.
 * - `copy(value)` returns the string to render, or `null` when it must be left out.
 *   For a draft it returns the text without the prefix.
 *   `copyList(values)` does the same for a list and drops the hidden entries.
 * - `todoKind(value)` is `"gap"`, `"draft"` or `undefined`, ready for a `data-todo`
 *   attribute. Components add no visible "draft" text of their own.
 *
 * How to use it in a component
 *
 *   const raw = site.about.systemsThinking;
 *   const paragraph = copy(raw);
 *   if (paragraph === null) return null;            // hidden in production
 *   return <p data-todo={todoKind(raw)}>{paragraph}</p>;
 *
 * Call `isTodo`, `isDraft` and `todoKind` on the value from `content/`, not on what
 * `copy()` returned: a draft that went through `copy()` has lost its prefix.
 *
 * A value that is not text for reading (a URL, an email address) must never be used while
 * it is a TODO, in any build: check `isTodo(value)` and render no link.
 *
 * Case study bodies follow the same rule block by block; see `lib/content/mdx.tsx`.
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

const DRAFT_PREFIX = /^\s*TODO\(feevol\) draft:\s*/;

/** True when `value` is a draft: text an agent wrote that Feevol has not approved yet. */
export function isDraft(value: unknown): value is string {
  return typeof value === "string" && DRAFT_PREFIX.test(value);
}

/** `"draft"`, `"gap"` or `undefined` (confirmed copy), for a `data-todo` attribute. */
export function todoKind(value: unknown): "draft" | "gap" | undefined {
  if (isDraft(value)) return "draft";
  return isTodo(value) ? "gap" : undefined;
}

/** The text of a draft without its `TODO(feevol) draft:` prefix. Other values are unchanged. */
export function stripDraftPrefix(value: string): string {
  return value.replace(DRAFT_PREFIX, "");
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
 * The text to render for a piece of copy, or `null` when it must be left out: a missing
 * value always, and a gap or a draft in a production build. Where unconfirmed copy shows,
 * a gap is returned as written and a draft is returned without its prefix.
 */
export function copy(value: string | null | undefined): string | null {
  if (value === null || value === undefined) return null;
  if (!isTodo(value)) return value;
  if (!showTodos()) return null;
  if (!isDraft(value)) return value;
  const text = stripDraftPrefix(value);
  return text === "" ? null : text;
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
