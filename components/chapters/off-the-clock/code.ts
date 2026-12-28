import type { Hobby } from "@/components/chapters/off-the-clock/wall";

/** The screen is dark in both themes, so its colours do not follow the theme. */
const color = {
  keyword: "text-pink",
  name: "text-sky",
  plain: "text-white",
  string: "text-lime",
  mark: "text-white/65",
};

export type Token = { text: string; className: string };
export type Line = { tokens: Token[]; hobby?: Hobby };

function token(kind: keyof typeof color, text: string): Token {
  return { text, className: color[kind] };
}

function hobbyLine(hobby: Hobby): Line {
  return { hobby, tokens: [token("string", `    "${hobby}"`), token("mark", ",")] };
}

export const lines: readonly Line[] = [
  { tokens: [token("keyword", "const "), token("name", "feevol"), token("mark", " = {")] },
  { tokens: [token("plain", "  offTheClock"), token("mark", ": [")] },
  hobbyLine("photography"),
  hobbyLine("coffee"),
  hobbyLine("travel"),
  hobbyLine("volleyball"),
  hobbyLine("volunteering"),
  { tokens: [token("mark", "  ],")] },
  {
    tokens: [
      token("plain", "  next"),
      token("mark", ": () => "),
      token("name", "build"),
      token("mark", "("),
      token("string", '"something new"'),
      token("mark", "),"),
    ],
  },
  { tokens: [token("mark", "};")] },
];

export function lineLength({ tokens }: Line): number {
  return tokens.reduce((sum, { text }) => sum + text.length, 0);
}

export const codeLength = lines.reduce((sum, line) => sum + lineLength(line), 0);
