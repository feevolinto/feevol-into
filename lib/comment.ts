import { site } from "@/content/site";

export type Comment = { name?: string; message: string };

/** There is no backend: a comment is an email the visitor sends from their own mail app. */
export function buildCommentLink({ name, message }: Comment): string {
  const from = name?.trim();
  const subject = from ? `Comment from ${from}` : "Comment from your portfolio";
  // Mail links need CRLF line breaks (RFC 6068).
  const body = message.trim().replace(/\r?\n/g, "\r\n");
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

const TYPING = "input:not([type=range], [type=checkbox], [type=radio]), textarea, select";

/** True for a plain C press while the visitor is not typing. */
export function isCommentShortcut(event: KeyboardEvent): boolean {
  if (event.key.toLowerCase() !== "c" || event.repeat || event.defaultPrevented) return false;
  if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return false;
  const target = event.target;
  if (!(target instanceof HTMLElement)) return true;
  return !target.isContentEditable && !target.matches(TYPING);
}

const SHORTCUT_KEY = "comment-shortcut";

/** WCAG 2.1.4: a single-key shortcut must have an off switch. It is in the comment dialog. */
export function isShortcutEnabled(): boolean {
  try {
    return localStorage.getItem(SHORTCUT_KEY) !== "off";
  } catch {
    return true;
  }
}

export function setShortcutEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(SHORTCUT_KEY, enabled ? "on" : "off");
  } catch {
    // Storage can be blocked; the shortcut then stays on.
  }
}
