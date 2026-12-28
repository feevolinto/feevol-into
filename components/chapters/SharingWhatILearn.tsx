import { ChapterHeading } from "@/components/chapters/ChapterHeading";
import type { ChapterProps } from "@/components/chapters/types";

export default function SharingWhatILearn({ layout }: ChapterProps) {
  return (
    <ChapterHeading
      chapter="sharingWhatILearn"
      lead="I share what"
      hand="I learn."
      tone="pink"
      layout={layout}
    />
  );
}
