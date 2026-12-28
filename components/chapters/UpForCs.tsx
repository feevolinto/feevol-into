import { ChapterHeading } from "@/components/chapters/ChapterHeading";
import type { ChapterProps } from "@/components/chapters/types";

export default function UpForCs({ layout }: ChapterProps) {
  return (
    <ChapterHeading
      chapter="upForCs"
      lead="Then I went to"
      hand="UP for CS."
      tone="tomato"
      size={92}
      layout={layout}
    />
  );
}
