import { ChapterHeading } from "@/components/chapters/ChapterHeading";
import type { ChapterProps } from "@/components/chapters/types";

export default function OffTheClock({ layout }: ChapterProps) {
  return (
    <ChapterHeading
      chapter="offTheClock"
      lead="Off the"
      hand="clock."
      tone="pink"
      size={76}
      layout={layout}
    />
  );
}
