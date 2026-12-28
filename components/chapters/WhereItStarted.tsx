import { ChapterHeading } from "@/components/chapters/ChapterHeading";
import type { ChapterProps } from "@/components/chapters/types";

export default function WhereItStarted({ layout }: ChapterProps) {
  return (
    <ChapterHeading
      chapter="whereItStarted"
      lead="It started with"
      hand="a hackathon."
      tone="sky"
      layout={layout}
    />
  );
}
