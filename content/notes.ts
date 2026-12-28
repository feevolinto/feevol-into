import type { PhotoId } from "@/content/photos";

export type Article = {
  id: string;
  title: string;
  summary?: string;
  source: string;
  date: string;
  detail?: string;
  href: string;
  photo: PhotoId;
};

/** The first article is the large one. */
export const articles: readonly Article[] = [
  {
    id: "larpd",
    title: "Larpd: The AWS Infrastructure Behind a Networking App",
    summary:
      "One QR scan, five hops, and a firewall that turned out to be the priciest stop on the route.",
    source: "AWS Builder Center",
    date: "Dec 23, 2026",
    href: "https://builder.aws.com/content/3Nq3gYeX0yf3F0gDWPEwLDQvogq/larpd-the-aws-infrastructure-behind-a-networking-app",
    photo: "article-larpd",
  },
  {
    id: "ci",
    title:
      "My CI Minutes Ran Out Before Breakfast. Here’s How I Fixed My Builds with a Self-Hosted GitHub Runner",
    source: "DEV",
    date: "Dec 23, 2026",
    detail: "6 min read",
    href: "https://dev.to/feevol_into/my-ci-minutes-ran-out-before-breakfast-heres-how-i-fixed-my-builds-with-a-self-hosted-github-ndd",
    photo: "article-ci",
  },
  {
    id: "bingo",
    title:
      "BINGO! How Side Quests Orchestrated 400+ Builders at AWS Student Community Day Mindanao 2026",
    source: "AWS Builder Center",
    date: "Dec 4, 2026",
    href: "https://builder.aws.com/content/3MvTt4LPJNkAjMYhDnR3rmSc6fn/bingo-how-side-quests-orchestrated-400-builders-at-aws-student-community-day-mindanao-2026",
    photo: "article-bingo",
  },
  {
    id: "mern",
    title: "From Zero to Full-Stack: Getting Started with Your First MERN Architecture Project",
    source: "DEV, UP Mindanao SPARCS",
    date: "Feb 22, 2026",
    detail: "Co-written, 19 min read",
    href: "https://dev.to/up_min_sparcs/from-zero-to-full-stack-getting-started-with-your-first-mern-mongodb-expressjs-reactjs-5c35",
    photo: "article-mern",
  },
];

export const paper = {
  label: "Published research",
  title:
    "A Vector Autoregressive (VAR) Model for the Hourly Forecasting of Climatological Data in General Santos City",
  role: "Co-author",
  venue: "DLSU Senior High School Research Congress Conference Proceedings, Vol. 5, Iss. 3 (2025)",
  action: "Read the paper",
  href: "https://animorepository.dlsu.edu.ph/dlsushsresconproceedings/vol5/iss3/6/",
};
