import type { ComponentType } from "react";

import Competitions from "@/components/chapters/Competitions";
import GrowingBuilders from "@/components/chapters/GrowingBuilders";
import OffTheClock from "@/components/chapters/OffTheClock";
import SharingWhatILearn from "@/components/chapters/SharingWhatILearn";
import UpForCs from "@/components/chapters/UpForCs";
import WhatsNext from "@/components/chapters/WhatsNext";
import WhereItStarted from "@/components/chapters/WhereItStarted";
import type { ChapterProps } from "@/components/chapters/types";
import type { ChapterId } from "@/content/chapters";

export const chapterComponents: Record<ChapterId, ComponentType<ChapterProps>> = {
  whereItStarted: WhereItStarted,
  upForCs: UpForCs,
  growingBuilders: GrowingBuilders,
  sharingWhatILearn: SharingWhatILearn,
  competitions: Competitions,
  offTheClock: OffTheClock,
  whatsNext: WhatsNext,
};
