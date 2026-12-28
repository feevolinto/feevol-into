import type { TabId } from "@/components/landing/ask/tabs";

/**
 * Word beginnings that point at an answer; a phrase works too. On a tie the first list wins, so the
 * lists run from the most telling words to the most general.
 */
const hints: readonly [TabId, readonly string[]][] = [
  [
    "speaking",
    ["talk", "speak", "speech", "spoke", "panel", "present", "conference", "workshop", "lectur"],
  ],
  [
    "notes",
    ["note", "wrote", "writ", "blog", "article", "read", "post", "paper", "publi", "research"],
  ],
  [
    "community",
    ["communit", "member", "meetup", "volunteer", "team", "student builder", "build with", "event"],
  ],
  [
    "experience",
    [
      "experience",
      "impact",
      "work",
      "job",
      "role",
      "career",
      "compan",
      "stud",
      "school",
      "degree",
      "educat",
      "universit",
      "scholar",
      "hackathon",
      "competi",
      "award",
      "win",
      "won",
      "certif",
    ],
  ],
  [
    "projects",
    [
      "project",
      "build",
      "built",
      "made",
      "make",
      "app",
      "product",
      "portfolio",
      "software",
      "website",
      "code",
      "github",
      "larpd",
      "frizko",
      "solar",
      "siyasat",
    ],
  ],
];

/** The answer a typed question is about, or null when no word gives it away. */
export function matchTab(question: string): TabId | null {
  const words = ` ${
    question
      .toLowerCase()
      .match(/[a-z0-9]+/g)
      ?.join(" ") ?? ""
  }`;
  let best: TabId | null = null;
  let most = 0;
  for (const [id, starts] of hints) {
    const found = starts.filter((start) => words.includes(` ${start}`)).length;
    if (found > most) [best, most] = [id, found];
  }
  return best;
}
