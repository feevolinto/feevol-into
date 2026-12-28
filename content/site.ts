export const site = {
  name: "Feevol Into",
  /** Follows the name in the browser tab and in link previews. */
  role: "Software Engineer & Product Designer",
  url: "https://www.fvlnt.tech",
  tagline: "I design solutions that scale.",
  intro: "I’m Feevol Into, a software engineer and product designer.",
  email: "intofeevol@gmail.com",
  github: "https://github.com/feevolinto",
  linkedin: "https://www.linkedin.com/in/feevolinto",
  motto: "Think beyond. Build without limits.",
  signOff: "Built from Mindanao, for the world.",
} as const;

type Credential = {
  name: string;
  /** Pressed, it goes to this entry of Experience. */
  entry: string;
  /** Feevol's cursor comes along and says this there. */
  thanks?: string;
};

/** What the comment pin by the portrait says. */
export const credentials: readonly Credential[] = [
  {
    name: "AWS Certified Cloud Practitioner",
    entry: "cloud-practitioner",
    thanks: "I’m an AWS Certified Cloud Practitioner. Thanks for clicking!",
  },
  { name: "Aboitiz Scholar", entry: "aboitiz" },
];
