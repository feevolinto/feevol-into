import type { PhotoId } from "@/content/photos";
import type { Tone } from "@/lib/tone";

export type ChapterId =
  | "whereItStarted"
  | "upForCs"
  | "growingBuilders"
  | "sharingWhatILearn"
  | "competitions"
  | "offTheClock"
  | "whatsNext";

export type Chapter = {
  id: ChapterId;
  /** The hash on /about, and the id of the chapter's section. */
  slug: string;
  /** The name tab on the frame, and the canvas control. */
  label: string;
  /** The button on an unbuilt frame. */
  buildLabel: string;
  tone: Tone;
  column: 0 | 1 | 2 | 3;
  row: 0 | 1;
  /** Left edge of the Figma frame inside the 1560 x 1000 box. Add it to every x in the design. */
  designX: number;
  /** The folder on the About landing. What's next has none. */
  folder?: { label: string; photos: readonly PhotoId[] };
};

/** In story order. */
export const chapters: readonly Chapter[] = [
  {
    id: "whereItStarted",
    slug: "where-it-started",
    label: "Where it started",
    buildLabel: "Build where it started",
    tone: "pink",
    column: 1,
    row: 0,
    designX: 98,
    folder: {
      label: "where it started",
      photos: ["hackathon-stage", "hackathon-product", "hackathon-team"],
    },
  },
  {
    id: "upForCs",
    slug: "up-for-cs",
    label: "UP for CS",
    buildLabel: "Build UP for CS",
    tone: "lime",
    column: 2,
    row: 0,
    designX: 100,
    folder: { label: "UP for CS", photos: ["siyasat-team", "siyasat-poster"] },
  },
  {
    id: "growingBuilders",
    slug: "growing-builders",
    label: "Growing builders",
    buildLabel: "Build the community",
    tone: "sky",
    column: 3,
    row: 0,
    designX: 36,
    folder: {
      label: "growing builders",
      photos: ["tutorials-dojo-meetup", "innovation-cup", "community-day"],
    },
  },
  {
    id: "sharingWhatILearn",
    slug: "sharing-what-i-learn",
    label: "Sharing what I learn",
    buildLabel: "Build what I share",
    tone: "blue",
    column: 3,
    row: 1,
    designX: 26,
    folder: {
      label: "sharing what I learn",
      photos: ["serverless-screen", "panel-stage", "innovation-cup-portrait"],
    },
  },
  {
    id: "competitions",
    slug: "competitions",
    label: "Competitions",
    buildLabel: "Build competitions",
    tone: "tomato",
    column: 2,
    row: 1,
    designX: -21,
    folder: {
      label: "competitions",
      photos: ["subay-award", "frizko-enactus", "provision-award"],
    },
  },
  {
    id: "offTheClock",
    slug: "off-the-clock",
    label: "Off the clock",
    buildLabel: "Build off the clock",
    tone: "pink",
    column: 1,
    row: 1,
    designX: -60,
    folder: { label: "off the clock", photos: ["harbin", "vietnam", "volunteering"] },
  },
  {
    id: "whatsNext",
    slug: "whats-next",
    label: "What’s next",
    buildLabel: "Build what’s next",
    tone: "lime",
    column: 0,
    row: 1,
    designX: 69,
  },
];

export function getChapter(id: ChapterId): Chapter {
  return chapters.find((chapter) => chapter.id === id)!;
}

/** World units: the size of the About canvas, and of the box each chapter fills. */
export const WORLD = { width: 7940, height: 2620 };
export const CHAPTER_SIZE = { width: 1560, height: 1000 };

/** Where the About landing sits. */
export const LANDING_CELL = { column: 0, row: 0 } as const;

/** Top left corner of a cell's 1560 x 1000 box. Its centre is x = 1030 + 1960 * column. */
export function cellOrigin({ column, row }: Pick<Chapter, "column" | "row">) {
  return { x: 250 + 1960 * column, y: 240 + 1320 * row };
}
