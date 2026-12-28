import type { PhotoId } from "@/content/photos";
import type { ToolId } from "@/content/tools";
import type { OrTodo } from "@/lib/todo";
import type { Tone } from "@/lib/tone";

export type ExperienceEntry = {
  id: string;
  title: OrTodo;
  org: OrTodo;
  date: OrTodo;
  summary?: OrTodo;
  tools?: readonly ToolId[];
  photo?: PhotoId;
  /** The certificate itself, on the back of its card. */
  certificate?: PhotoId;
  /** Handwritten under the photo. */
  caption?: string;
};

export type ExperienceGroup = {
  id: "work" | "certifications" | "community" | "competitions" | "education";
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
        id: "larpd",
        title: "Founder, Software Engineer and Product Designer",
        org: "Larpd",
        date: "Dec 2026 – Present",
        tools: ["aws", "typescript", "nextjs", "react", "terraform", "dynamodb"],
      },
      {
        id: "frizko",
        title: "Founder, Software Engineer, Product Designer and Business Analyst",
        org: "Frizko",
        date: "Sep 2026 – Present",
        tools: ["aws", "nextjs", "fastapi"],
      },
      {
        id: "sbg-engineer",
        title: "Software Engineer",
        org: "AWS SBG UP Mindanao",
        date: "Jan 2026 – Present",
        tools: ["aws"],
      },
      {
        id: "provision",
        title: "Product Designer and Business Analyst",
        org: "ProVision",
        date: "Oct 2025 – Present",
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
];
