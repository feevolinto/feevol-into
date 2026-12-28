import type { PhotoId } from "@/content/photos";
import type { Tone } from "@/lib/tone";

export type Project = {
  id: string;
  name: string;
  summary: string;
  href: string;
  linkLabel: string;
  photo: PhotoId;
  device: "browser" | "phone";
  tone: Tone;
};

export const projectsHeading = "Selected works";

export const projects: readonly Project[] = [
  {
    id: "larpd",
    name: "Larpd",
    summary: "Build your portfolio. Network with it.",
    href: "https://larpd.fvlnt.tech",
    linkLabel: "larpd.fvlnt.tech",
    photo: "project-larpd",
    device: "browser",
    tone: "lime",
  },
  {
    id: "frizko",
    name: "Frizko",
    summary:
      "Cold Chain Intelligence Platform for Agentic Discovery and Matching for Frozen Seafood.",
    href: "https://frizko.vercel.app",
    linkLabel: "frizko.vercel.app",
    photo: "project-frizko",
    device: "phone",
    tone: "sky",
  },
  {
    id: "solarscope",
    name: "SolarScope PH",
    summary:
      "AI-powered solar intelligence that helps Philippine homeowners, SMEs and institutions make data-driven solar investment decisions.",
    href: "https://github.com/feevolinto/solarscope-ph",
    linkLabel: "GitHub",
    photo: "project-solarscope",
    device: "browser",
    tone: "tomato",
  },
  {
    id: "siyasat",
    name: "UP Siyasat",
    summary:
      "A digital repository platform for University of the Philippines Mindanao built to preserve, organize, and expand access to the university’s scholarly and institutional research outputs.",
    href: "https://github.com/feevolinto/UP-Siyasat",
    linkLabel: "GitHub",
    photo: "project-siyasat",
    device: "browser",
    tone: "pink",
  },
];
