import type { PhotoId } from "@/content/photos";

type CommunityPhoto = { photo: PhotoId; caption: string };

export const community = {
  headline: "I build tech communities, not just products.",
  memberCount: "980+",
  memberLabel: "members",
  group: "AWS Student Builder Group, UP Mindanao",
  /** Left column top to bottom, then the right column. */
  photos: [
    { photo: "core-team", caption: "the core team" },
    { photo: "sbg-workshop", caption: "sbg workshop" },
    { photo: "mini-meetup", caption: "aws mini meetup" },
    { photo: "community-day", caption: "student community day" },
    { photo: "year-end-meetup", caption: "year-end meetup" },
    { photo: "ai-workshop", caption: "AI workshop" },
  ] satisfies CommunityPhoto[],
  invite: "come join us!",
};
