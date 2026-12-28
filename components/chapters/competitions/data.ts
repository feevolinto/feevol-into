import type { PhotoId } from "@/content/photos";
import type { OrTodo } from "@/lib/todo";
import type { Tone } from "@/lib/tone";

export type CompetitionId = "frizko" | "subay" | "provision";

export type Competition = {
  id: CompetitionId;
  photo: PhotoId;
  /** Names the photo's button. */
  label: string;
  project: { name: string; tone: Tone };
  /** A strong first line above the text. */
  lead?: string;
  text: string;
  result: { rank: string; detail: string; event: string };
};

/** The photo stack follows this order, starting from the chosen one. */
export const competitions: readonly Competition[] = [
  {
    id: "frizko",
    photo: "frizko-enactus",
    label: "Frizko at Enactus",
    project: { name: "Frizko", tone: "lime" },
    lead: "Cold Chain Intelligence Platform for Agentic Discovery and Matching for Frozen Seafood.",
    text: "Transforming the way Philippine Frozen Seafood is stored, matched, and brought to market.",
    result: {
      rank: "Top 30",
      detail: "out of 200",
      event: "Enactus Philippines National Competition and Innovation Summit 2026",
    },
  },
  {
    id: "subay",
    photo: "subay-award",
    label: "Subay Hackathon",
    project: { name: "Frizko", tone: "lime" },
    text: "Frizko also took 1st runner-up at the Subay Hackathon.",
    result: { rank: "1st", detail: "runner-up", event: "Subay Hackathon" },
  },
  {
    id: "provision",
    photo: "provision-award",
    label: "ProVision at AI Hackathon",
    project: { name: "ProVision", tone: "pink" },
    text: "An AI-powered SaaS for smart inventory, sales forecasting and supply network mapping, with a B2B raw material marketplace for MSMEs.",
    result: { rank: "Top 5", detail: "winner", event: "AI Hackathon: MSME Edition 2025" },
  },
];

export const SAMPLE_CATCH = "Yellowfin Tuna 500kg";

type ColdStorage = { name: OrTodo; distance: OrTodo; tone: Tone };

export const coldStorages: readonly ColdStorage[] = [
  { name: { todo: "Cold storage name 1" }, distance: { todo: "Distance 1" }, tone: "lime" },
  { name: { todo: "Cold storage name 2" }, distance: { todo: "Distance 2" }, tone: "pink" },
  { name: { todo: "Cold storage name 3" }, distance: { todo: "Distance 3" }, tone: "tomato" },
];
