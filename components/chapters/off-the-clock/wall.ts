import type { PhotoId } from "@/content/photos";
import type { TodoNote } from "@/lib/todo";
import type { Tone } from "@/lib/tone";

/** The lines of code that light up photos. */
export type Hobby = "photography" | "coffee" | "travel" | "volleyball" | "volunteering";

export type Print = {
  photo: PhotoId | TodoNote;
  caption: string;
  /** Besides photography, which is every photo on the wall. */
  hobby?: Hobby;
};

export type WallPrint = Print & {
  photo: PhotoId;
  tape: Tone;
  rotation: number;
  /** In the design's units, before rotation. */
  at: { left: number; top: number; width: number };
};

export const wall: readonly WallPrint[] = [
  {
    photo: "volleyball",
    caption: "volleyball",
    hobby: "volleyball",
    tape: "pink",
    rotation: 3,
    at: { left: 444, top: -31, width: 182 },
  },
  {
    photo: "harbin",
    caption: "harbin",
    hobby: "travel",
    tape: "sky",
    rotation: -2,
    at: { left: 656, top: -31, width: 230 },
  },
  {
    photo: "volunteering",
    caption: "volunteering",
    hobby: "volunteering",
    tape: "lime",
    rotation: 2,
    at: { left: 903, top: -38, width: 182 },
  },
  {
    photo: "shanghai",
    caption: "shanghai",
    hobby: "travel",
    tape: "tomato",
    rotation: -3,
    at: { left: 1117, top: -29, width: 230 },
  },
  {
    photo: "bros",
    caption: "bros",
    tape: "pink",
    rotation: 3,
    at: { left: 1362, top: -35, width: 182 },
  },
  {
    photo: "vietnam",
    caption: "Vietnam",
    hobby: "travel",
    tape: "lime",
    rotation: -3,
    at: { left: 1363, top: 222, width: 196 },
  },
];

export const coffee: Print = {
  photo: { todo: "Your coffee photo" },
  caption: "coffee",
  hobby: "coffee",
};

export function isAbout(print: Print, hobby: Hobby): boolean {
  return hobby === "photography" || print.hobby === hobby;
}
