"use client";

import { useState } from "react";

import { ChapterHeading } from "@/components/chapters/ChapterHeading";
import { DeskArt } from "@/components/chapters/off-the-clock/DeskArt";
import { Hint, HintArrow } from "@/components/chapters/off-the-clock/Hint";
import { InstantCamera } from "@/components/chapters/off-the-clock/InstantCamera";
import { Monitor } from "@/components/chapters/off-the-clock/Monitor";
import { TapedPrint } from "@/components/chapters/off-the-clock/TapedPrint";
import {
  type Hobby,
  type Print,
  coffee,
  isAbout,
  wall,
} from "@/components/chapters/off-the-clock/wall";
import type { ChapterProps } from "@/components/chapters/types";
import { AgentCursor } from "@/components/ui/AgentCursor";
import { getChapter } from "@/content/chapters";
import { isShown } from "@/lib/todo";

const intro =
  "When I’m not building, it’s photography, coffee, travel, volleyball and volunteering.";

export default function OffTheClock({ layout, built }: ChapterProps) {
  const [preview, setPreview] = useState<Hobby | null>(null);
  const [pinned, setPinned] = useState<Hobby | null>(null);
  const [presses, setPresses] = useState(0);
  const active = preview ?? pinned;

  // The coffee photo is still missing, so in production the camera starts with an empty place.
  const prints: (Print | undefined)[] = [isShown(coffee.photo) ? coffee : undefined, ...wall];
  const print =
    prints[0] || presses === 0
      ? prints[presses % prints.length]
      : wall[(presses - 1) % wall.length];

  // A line without photos dims nothing.
  const dimOthers =
    active !== null && [print, ...wall].some((item) => item && isAbout(item, active));

  const photos = wall.map((item) => ({
    ...item,
    state:
      active && isAbout(item, active)
        ? ("lit" as const)
        : dimOthers
          ? ("dimmed" as const)
          : ("resting" as const),
  }));

  const monitor = {
    built,
    active,
    pinned,
    onPreview: setPreview,
    onPin: (hobby: Hobby) => setPinned((current) => (current === hobby ? null : hobby)),
  };
  const camera = {
    print,
    presses,
    active,
    dimOthers,
    onPress: () => setPresses((count) => count + 1),
  };

  const heading = (
    <ChapterHeading
      chapter="offTheClock"
      lead="Off the"
      hand="clock."
      tone="pink"
      size={76}
      layout={layout}
    />
  );
  const lineHint = (
    <>
      <span className="hidden pointer-fine:inline">hover a line</span>
      <span className="pointer-fine:hidden">tap a line</span>
    </>
  );

  if (layout === "canvas") {
    return (
      <>
        {heading}
        <div
          data-canvas
          className="absolute top-0"
          style={{ left: getChapter("offTheClock").designX }}
        >
          <p className="absolute top-[209px] left-0 w-[290px] text-[22px] leading-[31px] text-mute">
            {intro}
          </p>
          <DeskArt />
          {photos.map(({ at, tape, rotation, state, ...item }) => (
            <TapedPrint
              key={item.photo}
              print={item}
              tape={tape}
              rotation={rotation}
              state={state}
              className="absolute text-[14px]"
              style={at}
            />
          ))}
          <Monitor
            {...monitor}
            className="absolute top-[209px] left-[729px] w-[558px] text-[15.3px]"
          />
          <AgentCursor role="designer" className="absolute top-[405px] left-[1017px] text-[19px]" />
          <InstantCamera {...camera} className="absolute top-[216px] left-[504px]" />
          <Hint className="absolute top-[582px] left-[338px]">press me</Hint>
          <HintArrow className="absolute top-[529px] left-[437px] w-14" />
          <Hint className="absolute top-[546px] left-[1343px]">{lineHint}</Hint>
          <HintArrow className="absolute top-[512px] left-[1296px] w-[50px] -scale-x-100" />
        </div>
      </>
    );
  }

  return (
    <div data-stacked>
      {heading}
      <p className="mt-6 max-w-md text-lg text-mute">{intro}</p>
      <div className="mt-12 grid grid-cols-3 items-center gap-x-2 gap-y-5 sm:gap-x-8 sm:gap-y-7">
        {photos.map(({ tape, rotation, state, ...item }) => (
          <TapedPrint
            key={item.photo}
            print={item}
            tape={tape}
            rotation={rotation}
            state={state}
            className="relative mx-auto w-full max-w-60 text-[10px] sm:text-[14px]"
          />
        ))}
      </div>
      <div className="mt-8 flex flex-col gap-14 md:mt-14 md:flex-row-reverse md:items-end md:gap-0">
        <div className="@container min-w-0 md:flex-1">
          <Hint className="mb-3 block w-fit">{lineHint}</Hint>
          <Monitor {...monitor} className="text-[clamp(12px,3.6cqi,15.3px)]" />
          <div
            aria-hidden
            className="mx-auto h-16 w-[68px] bg-linear-to-r from-[#8d9098] via-[#d9dbe0] to-[#8d9098]"
          />
          <TableTop />
        </div>
        <div className="md:w-64">
          <div className="relative mx-auto w-[201px] md:mx-0">
            <InstantCamera {...camera} className="relative" />
            <Hint className="absolute -right-3 bottom-[176px] z-20">press me</Hint>
          </div>
          <TableTop />
        </div>
      </div>
    </div>
  );
}

function TableTop() {
  return <div aria-hidden className="h-[25px] border-b-[7px] border-[#b57c4b] bg-[#d9a06b]" />;
}
