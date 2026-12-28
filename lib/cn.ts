/** Joins class names. It does not resolve Tailwind conflicts, so never pass two for one property. */
export function cn(...parts: (string | false | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}
