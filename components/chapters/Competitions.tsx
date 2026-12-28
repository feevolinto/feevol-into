"use client";

import { type ReactNode, useState } from "react";

import { ChapterHeading } from "@/components/chapters/ChapterHeading";
import { type CompetitionId, competitions } from "@/components/chapters/competitions/data";
import { FrizkoChat } from "@/components/chapters/competitions/FrizkoChat";
import { HandNote } from "@/components/chapters/competitions/HandNote";
import { PhotoDeck } from "@/components/chapters/competitions/PhotoDeck";
import { ProVisionPanel } from "@/components/chapters/competitions/ProVisionPanel";
import { Result } from "@/components/chapters/competitions/Result";
import { SwapFallback, SwapItem } from "@/components/chapters/competitions/SwapItem";
import type { ChapterProps } from "@/components/chapters/types";
import { getChapter } from "@/content/chapters";
import { cn } from "@/lib/cn";

const { designX } = getChapter("competitions");

export default function Competitions({ layout }: ChapterProps) {
  const [chosen, setChosen] = useState<CompetitionId>("frizko");
  const canvas = layout === "canvas";

  const heading = (
    <ChapterHeading
      chapter="competitions"
      lead="Then came the"
      hand="competitions."
      tone="pink"
      size={76}
      layout={layout}
    />
  );
  const story = <Story chosen={chosen} canvas={canvas} />;
  const deck = <PhotoDeck chosen={chosen} onChoose={setChosen} />;
  const panel = <Panel chosen={chosen} />;
  const result = <Result chosen={chosen} wide={!canvas} />;

  if (canvas) {
    return (
      <>
        {heading}
        <Place x={0} y={203} width={486}>
          {story}
        </Place>
        <Place x={0} y={376} width={525}>
          {deck}
        </Place>
        <Place x={531} y={0} width={486} className="text-lg">
          {panel}
        </Place>
        <Place x={1080} y={0} width={535}>
          {result}
        </Place>
      </>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-x-10 gap-y-12 md:grid-cols-2">
      <SwapFallback />
      <div className="min-w-0 space-y-8">
        {heading}
        {story}
        <div className="max-w-[525px]">{deck}</div>
      </div>
      <div className="w-full max-w-[486px] min-w-0">{panel}</div>
      <div className="w-full max-w-[535px] min-w-0 md:col-span-2 md:max-w-none">{result}</div>
    </div>
  );
}

function Story({ chosen, canvas }: { chosen: CompetitionId; canvas: boolean }) {
  return (
    <div className="grid grid-cols-1">
      {competitions.map(({ id, lead, text }) => (
        <SwapItem key={id} active={id === chosen}>
          <div
            className={cn(
              "space-y-2 leading-snug",
              !canvas ? "text-lg" : lead ? "text-[19px]" : "text-[22px]",
            )}
          >
            {lead && <p className="font-semibold">{lead}</p>}
            <p className="text-mute">{text}</p>
          </div>
        </SwapItem>
      ))}
    </div>
  );
}

/** Frizko won both of the first two, so they share one chat, which keeps its conversation. */
function Panel({ chosen }: { chosen: CompetitionId }) {
  return (
    <div className="grid grid-cols-1">
      <SwapItem active={chosen !== "provision"}>
        <FrizkoChat />
        <HandNote className="mt-1.5 justify-center text-[2.125rem]">text your catch</HandNote>
      </SwapItem>
      <SwapItem active={chosen === "provision"}>
        <ProVisionPanel />
      </SwapItem>
    </div>
  );
}

type PlaceProps = {
  x: number;
  y: number;
  width: number;
  className?: string;
  children: ReactNode;
};

/** Puts a piece where the design has it, in world units. */
function Place({ x, y, width, className, children }: PlaceProps) {
  return (
    <div className={cn("absolute", className)} style={{ left: designX + x, top: y, width }}>
      {children}
    </div>
  );
}
