"use client";

import { type CSSProperties, useId, useState } from "react";

import { NightScene } from "@/components/chapters/where-it-started/NightScene";
import { PlayHint } from "@/components/chapters/where-it-started/PlayHint";
import { nightAt } from "@/components/chapters/where-it-started/night";

const track = "linear-gradient(90deg, #ff8a5c, #5a499d 25%, #1b2154 50%, #5a6ec2 75%, #ffcb8e)";
const sunThumb = "#ffd66b";
const moonThumb =
  "radial-gradient(circle at 34% 36%, #c9c9c4 13%, transparent 15%), radial-gradient(circle at 66% 60%, #c9c9c4 9%, transparent 11%), radial-gradient(circle at 42% 74%, #c9c9c4 6%, transparent 8%), #f5f5f0";

const thumbClass =
  "[&::-webkit-slider-thumb]:size-11 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-3 [&::-webkit-slider-thumb]:border-solid [&::-webkit-slider-thumb]:border-blue [&::-webkit-slider-thumb]:[background:var(--thumb)] [&::-moz-range-thumb]:box-border [&::-moz-range-thumb]:size-11 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-3 [&::-moz-range-thumb]:border-solid [&::-moz-range-thumb]:border-blue [&::-moz-range-thumb]:[background:var(--thumb)]";

/** Drag from sunset to sunrise: the sky and the laptop follow. It starts at sunrise, on stage. */
export function NightSlider() {
  const [value, setValue] = useState(100);
  const id = useId();
  const night = nightAt(value);
  return (
    <div>
      <NightScene night={night} />
      <div className="relative mt-[22px] h-11">
        <div
          aria-hidden
          className="absolute inset-x-0 top-1/2 h-4 -translate-y-1/2 rounded-full"
          style={{ background: track }}
        />
        <input
          id={id}
          type="range"
          min={0}
          max={100}
          value={value}
          aria-valuetext={night.phase}
          onChange={(event) => setValue(event.target.valueAsNumber)}
          className={`relative block size-full cursor-grab appearance-none rounded-full bg-transparent active:cursor-grabbing ${thumbClass}`}
          style={{ "--thumb": night.phase === "midnight" ? moonThumb : sunThumb } as CSSProperties}
        />
      </div>
      <PlayHint rotation={-2} className="mt-2 ml-[4%] sm:ml-[8%]">
        <label htmlFor={id}>drag the night</label>
      </PlayHint>
    </div>
  );
}
