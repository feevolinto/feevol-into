import type { PhotoId } from "@/content/photos";
import type { OrTodo } from "@/lib/todo";
import type { Tone } from "@/lib/tone";

export type ExperienceEntry = {
  id: string;
  title: OrTodo;
  org: OrTodo;
  date: OrTodo;
  summary?: OrTodo;
  photo?: PhotoId;
  /** The certificate itself, on the back of its card. */
  certificate?: PhotoId;
  /** Handwritten under the photo. */
  caption?: string;
};

export type ExperienceGroup = {
  id: "work" | "education" | "community" | "competitions" | "certifications";
  label: string;
  tone: Tone;
  entries: readonly ExperienceEntry[];
};

/** Community opens first. */
export const defaultExperienceGroup: ExperienceGroup["id"] = "community";

export const experienceClosing = "and I keep committing…";

export const experience: readonly ExperienceGroup[] = [
  {
    id: "work",
    label: "Work",
    tone: "sky",
    entries: [
      {
        id: "work-1",
        title: { todo: "Work role 1" },
        org: { todo: "Company 1" },
        date: { todo: "Dates 1" },
        summary: { todo: "One line about role 1" },
      },
      {
        id: "work-2",
        title: { todo: "Work role 2" },
        org: { todo: "Company 2" },
        date: { todo: "Dates 2" },
        summary: { todo: "One line about role 2" },
      },
    ],
  },
  {
    id: "education",
    label: "Education",
    tone: "pink",
    entries: [
      {
        id: "up-mindanao",
        title: "BS Computer Science",
        org: "University of the Philippines Mindanao",
        date: { todo: "UP degree dates" },
        photo: "siyasat-team",
        caption: "us presenting Siyasat",
      },
      {
        id: "aboitiz",
        title: "Aboitiz Future Leaders Scholar",
        org: "Aboitiz Foundation",
        date: "2026",
        photo: "aboitiz-moa-signing",
        caption: "at the MOA signing",
      },
    ],
  },
  {
    id: "community",
    label: "Community",
    tone: "lime",
    entries: [
      {
        id: "aws-sbg",
        title: "Community Lead",
        org: "AWS Student Builder Group, UP Mindanao",
        date: { todo: "AWS SBG lead dates" },
        photo: "core-team",
        caption: "the core team",
      },
      {
        id: "community-day",
        title: "Event Lead",
        org: "AWS Student Community Day Mindanao",
        date: "2026",
        photo: "community-day",
        caption: "400+ builders showed up!",
      },
      {
        id: "innovation-cup",
        title: "Event Lead",
        org: "Innovation Cup Mindanao",
        date: "2026",
        photo: "innovation-cup",
        caption: "Innovation Cup Mindanao",
      },
    ],
  },
  {
    id: "competitions",
    label: "Competitions",
    tone: "tomato",
    entries: [
      {
        id: "subay",
        title: "1st runner-up",
        org: "Subay Hackathon",
        date: { todo: "Subay Hackathon date" },
        photo: "subay-award",
      },
      {
        id: "enactus",
        title: "Top 30 out of 200",
        org: "Enactus Philippines National Competition",
        date: "2026",
        photo: "frizko-enactus",
      },
      {
        id: "ai-hackathon",
        title: "Top 5 winner",
        org: "AI Hackathon: MSME Edition",
        date: "2025",
        photo: "provision-award",
        caption: "with ProVision",
      },
      {
        id: "space-apps",
        title: "Product Designer",
        org: "NASA Space Apps Challenge Valencia",
        date: { todo: "NASA Space Apps date" },
        photo: "hackathon-team",
        caption: "my team",
      },
    ],
  },
  {
    id: "certifications",
    label: "Certifications",
    tone: "blue",
    entries: [
      {
        id: "cloud-practitioner",
        title: "AWS Certified Cloud Practitioner",
        org: "Amazon Web Services",
        date: "Nov 2026",
        photo: "badge-cloud-practitioner",
        certificate: "certificate-cloud-practitioner",
      },
      {
        id: "ai-fluency",
        title: "AI Fluency",
        org: "Anthropic",
        date: { todo: "AI Fluency date" },
        certificate: "certificate-ai-fluency",
      },
    ],
  },
];
