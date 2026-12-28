import type { Tone } from "@/lib/tone";

export const tabs = [
  { id: "projects", tone: "tomato", label: "Projects", question: "Show me what Feevol has built" },
  {
    id: "experience",
    tone: "sky",
    label: "Experience",
    question: "Where has Feevol made an impact?",
  },
  { id: "community", tone: "lime", label: "Community", question: "Who does Feevol build with?" },
  { id: "speaking", tone: "blue", label: "Speaking", question: "Where has Feevol spoken?" },
  { id: "notes", tone: "pink", label: "Notes", question: "What has Feevol written?" },
] as const satisfies readonly { id: string; tone: Tone; label: string; question: string }[];

export type TabId = (typeof tabs)[number]["id"];

export const DEFAULT_TAB: TabId = "projects";

export function questionFor(id: TabId): string {
  return tabs.find((tab) => tab.id === id)?.question ?? "";
}

/** The tab a query string asks for. Anything unknown is the default. */
export function readTab(search: string): TabId {
  const wanted = new URLSearchParams(search).get("tab");
  return tabs.find((tab) => tab.id === wanted)?.id ?? DEFAULT_TAB;
}

/** The same address with this tab in it. The default tab keeps the address clean. */
export function withTab(href: string, id: TabId): string {
  const url = new URL(href);
  if (id === DEFAULT_TAB) url.searchParams.delete("tab");
  else url.searchParams.set("tab", id);
  return url.href;
}
