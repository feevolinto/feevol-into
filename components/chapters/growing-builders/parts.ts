import type { partShapes } from "@/components/chapters/growing-builders/shapes";
import type { PhotoId } from "@/content/photos";
import type { Tone } from "@/lib/tone";

export type PartId = keyof typeof partShapes;

type Part = {
  id: PartId;
  label: string;
  tone: Tone;
  /** Front photo first. Two or three. */
  photos: readonly PhotoId[];
  /** How far the part moves, in drawing units, to close the server up. */
  closedShift: number;
  /** Height of the part's left and right corners in the 936 unit tall drawing. */
  leftY: number;
  rightY: number;
  /** What came of it, under the photos. */
  results?: { event: string; counts: readonly { count: string; label: string }[] };
  /** Top of its photos on the canvas, so they sit level with the part. */
  photosTop: number;
};

/** Top to bottom. */
export const parts: readonly Part[] = [
  {
    id: "workshops",
    label: "workshops",
    tone: "sky",
    photos: ["sbg-workshop", "serverless-workshop"],
    closedShift: 242,
    leftY: 162,
    rightY: 200,
    photosTop: -105,
  },
  {
    id: "talks",
    label: "talks",
    tone: "pink",
    photos: ["bscs-orientation", "talk-speaking"],
    closedShift: 121,
    leftY: 309,
    rightY: 347,
    photosTop: 42,
  },
  {
    id: "hackathons",
    label: "hackathons",
    tone: "blue",
    photos: ["innovation-cup", "innovation-cup-3", "innovation-cup-2"],
    closedShift: 0,
    results: {
      event: "Innovation Cup Mindanao",
      counts: [
        { count: "120+", label: "new founders" },
        { count: "25+", label: "new projects and ventures" },
      ],
    },
    leftY: 456,
    rightY: 495,
    photosTop: 226,
  },
  {
    id: "team",
    label: "the team",
    tone: "lime",
    photos: ["core-team", "year-end-meetup"],
    closedShift: -121,
    leftY: 607,
    rightY: 645,
    photosTop: 340,
  },
  {
    id: "events",
    label: "community events",
    tone: "tomato",
    photos: ["community-day", "tutorials-dojo-meetup", "ai-workshop"],
    closedShift: -235,
    leftY: 763,
    rightY: 802,
    photosTop: 446,
  },
];
