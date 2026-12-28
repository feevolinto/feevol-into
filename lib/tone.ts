export type Tone = "blue" | "tomato" | "sky" | "lime" | "pink";

/** Background plus the text colour that is readable on it. */
export const toneFill: Record<Tone, string> = {
  blue: "bg-blue text-on-blue",
  tomato: "bg-tomato text-ink",
  sky: "bg-sky text-ink",
  lime: "bg-lime text-ink",
  pink: "bg-pink text-ink",
};

export function toneVar(tone: Tone): string {
  return `var(--color-${tone})`;
}

export type AgentRole = "designer" | "engineer" | "solutions" | "community" | "feevol";

export const agentRoles: Record<AgentRole, { name: string; tone: Tone }> = {
  designer: { name: "Designer", tone: "pink" },
  engineer: { name: "Engineer", tone: "lime" },
  solutions: { name: "Solutions Builder", tone: "tomato" },
  community: { name: "Community Builder", tone: "sky" },
  feevol: { name: "Feevol", tone: "blue" },
};
