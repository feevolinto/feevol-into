import { ChapterHeading } from "@/components/chapters/ChapterHeading";
import type { ChapterProps } from "@/components/chapters/types";

export default function Competitions({ layout }: ChapterProps) {
  return (
    <ChapterHeading
      chapter="competitions"
      lead="Then came the"
      hand="competitions."
      tone="pink"
      size={76}
      layout={layout}
    />
  );
}
