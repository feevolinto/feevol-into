import { useEffect, useEffectEvent } from "react";
import { flushSync } from "react-dom";

import { callFeevol } from "@/lib/feevol";

const EVENT = "feevol:show-entry";

/** Where `showEntry` goes: the certificate of an entry, or else its row. */
export const cardId = (entryId: string) => `certificate-${entryId}`;
export const rowId = (entryId: string) => `entry-${entryId}`;

/** Opens Experience at an entry, from anywhere on the page. Given words, Feevol's cursor comes to say them. */
export function showEntry(entryId: string, words?: string) {
  // The answers each open their part of the way. The entry has to be laid out before going to it.
  flushSync(() => window.dispatchEvent(new CustomEvent(EVENT, { detail: entryId })));
  const target =
    document.getElementById(cardId(entryId)) ?? document.getElementById(rowId(entryId));
  if (!target) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: "center", behavior: reduced ? "instant" : "smooth" });
  if (words) callFeevol(target, words);
}

export function useShowEntry(onShow: (entryId: string) => void) {
  const show = useEffectEvent(onShow);
  useEffect(() => {
    const listen = (event: Event) => show((event as CustomEvent<string>).detail);
    window.addEventListener(EVENT, listen);
    return () => window.removeEventListener(EVENT, listen);
  }, []);
}
