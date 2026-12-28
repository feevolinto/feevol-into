import { ChapterHeading } from "@/components/chapters/ChapterHeading";
import type { ChapterProps } from "@/components/chapters/types";

export default function GrowingBuilders({ layout }: ChapterProps) {
  return (
    <ChapterHeading
      chapter="growingBuilders"
      lead="Then I grew"
      hand="builders."
      tone="lime"
      size={92}
      layout={layout}
    />
  );
}
