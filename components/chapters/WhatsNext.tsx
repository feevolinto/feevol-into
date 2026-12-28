import { ChapterHeading } from "@/components/chapters/ChapterHeading";
import type { ChapterProps } from "@/components/chapters/types";

export default function WhatsNext({ layout }: ChapterProps) {
  return (
    <ChapterHeading
      chapter="whatsNext"
      lead="What are we"
      hand="building next?"
      tone="sky"
      layout={layout}
    />
  );
}
