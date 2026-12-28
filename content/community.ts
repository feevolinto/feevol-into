import type { PhotoId } from "@/content/photos";
import type { Tone } from "@/lib/tone";

export type CommunityCard = {
  /** May hold a line break. */
  title: string;
  line: string;
  /** Take the place of the line one by one while the card is open. */
  topics?: string[];
  tone: Tone;
  photo: PhotoId;
  badge?: string;
  /** Shown together, with their names, when the card is open. The first is the tall one. */
  events?: [CommunityEvent, CommunityEvent, CommunityEvent];
};
type CommunityEvent = { name: string; photo: PhotoId };

export const community = {
  headline: "I build tech communities, not just products.",
  members: "980+ members",
  group: "AWS Student Builder Group, UP Mindanao",
  /** From left to right. The last one waits behind the others. */
  cards: [
    {
      title: "Meetups",
      line: "AWS",
      tone: "pink",
      photo: "mini-meetup",
      events: [
        { name: "mini meetup", photo: "mini-meetup" },
        { name: "TD meetup", photo: "tutorials-dojo-meetup" },
        { name: "year-end meetup", photo: "year-end-meetup" },
      ],
    },
    {
      title: "Certification\nbootcamps",
      line: "50+ nationwide",
      tone: "sky",
      photo: "certification-bootcamp",
    },
    {
      title: "Community Day",
      line: "Mindanao, 2026",
      tone: "blue",
      photo: "community-day",
      badge: "400+ participants",
    },
    {
      title: "Workshops",
      line: "AWS · AI",
      topics: ["Machine learning", "Data analytics", "Cloud computing", "Software development"],
      tone: "lime",
      photo: "ai-workshop",
    },
    {
      title: "Hackathons",
      line: "Innovation Cup Mindanao, 2026",
      tone: "tomato",
      photo: "innovation-cup",
    },
    { title: "Core team", line: "UP Mindanao", tone: "pink", photo: "core-team" },
  ] satisfies CommunityCard[] as CommunityCard[],
  /** Community Day opens in the center. */
  front: 2,
  invite: "come join us!",
};
