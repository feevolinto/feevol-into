import type { PhotoId } from "@/content/photos";

export type Talk = {
  id: string;
  title: string;
  event: string;
  kind: "Workshop" | "Panel" | "Talk";
  photo: PhotoId;
};

export const talks: readonly Talk[] = [
  {
    id: "serverless",
    title: "Serverless Web Development",
    event: "AWS Student Builder Group, UP Mindanao",
    kind: "Workshop",
    photo: "serverless-workshop",
  },
  {
    id: "panel",
    title: "Panel Discussion",
    event: "AWS Student Community Day Mindanao",
    kind: "Panel",
    photo: "panel-stage",
  },
  {
    id: "mind-the-gap",
    title: "Mind the Gap: AWS is doing what Universities are failing",
    event: "AWS Community Day Davao",
    kind: "Talk",
    photo: "mind-the-gap",
  },
  {
    id: "bscs-orientation",
    title: "Introduction to AWS and AWS SBG",
    event: "UP Mindanao BSCS Orientation",
    kind: "Talk",
    photo: "bscs-orientation",
  },
];

export const talksInvite = { aside: "want me at yours?", action: "Invite me to speak" };
