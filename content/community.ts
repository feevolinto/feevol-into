import type { PhotoId } from "@/content/photos";
import type { AgentRole } from "@/lib/tone";

type CommunityPhoto = { photo: PhotoId; caption: string };
type CommunityCursor = { label: string; role: AgentRole };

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
  /** The role only picks the colour. */
  cursors: [
    { label: "member", role: "community" },
    { label: "speaker", role: "designer" },
    { label: "volunteer", role: "engineer" },
    { label: "you?", role: "solutions" },
  ] satisfies CommunityCursor[],
  invite: "come join us!",
};
