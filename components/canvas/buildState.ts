import { useMemo, useSyncExternalStore } from "react";

import { type ChapterId, chapters } from "@/content/chapters";

/** Which chapters are built, kept for the browser session as a comma separated list of ids. */
const KEY = "about-built";

const listeners = new Set<() => void>();
/** Used when storage is blocked. */
let memory = "";

function read(): string {
  try {
    return sessionStorage.getItem(KEY) ?? "";
  } catch {
    return memory;
  }
}

function parse(saved: string): Set<ChapterId> {
  const ids = saved.split(",");
  return new Set(chapters.map(({ id }) => id).filter((id) => ids.includes(id)));
}

function save(ids: Iterable<ChapterId>) {
  memory = [...ids].join(",");
  try {
    sessionStorage.setItem(KEY, memory);
  } catch {
    // Remembered in `memory` until the page is left.
  }
  listeners.forEach((listener) => listener());
}

export function isBuilt(id: ChapterId): boolean {
  return parse(read()).has(id);
}

export function markBuilt(id: ChapterId) {
  save(parse(read()).add(id));
}

export function clearBuilt() {
  save([]);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function useBuilt(): ReadonlySet<ChapterId> {
  const saved = useSyncExternalStore(subscribe, read, () => "");
  return useMemo(() => parse(saved), [saved]);
}
