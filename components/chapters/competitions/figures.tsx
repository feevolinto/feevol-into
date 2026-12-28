import { StoreIcon } from "@/components/chapters/competitions/icons";
import { cn } from "@/lib/cn";
import { type Tone, toneFill } from "@/lib/tone";

const COLUMNS = 20;
const PITCH = 27;

/** 200 entries, the top 30 lit. The words below say the same, so it is decoration. */
export function EntriesFigure() {
  return (
    <svg viewBox="0 0 533 263" className="w-full" aria-hidden>
      {Array.from({ length: 200 }, (_, index) => (
        <circle
          key={index}
          cx={10 + (index % COLUMNS) * PITCH}
          cy={10 + Math.floor(index / COLUMNS) * PITCH}
          r={9.25}
          className={index < 30 ? "fill-lime stroke-ink light:stroke-[1.5]" : "fill-mute/30"}
        />
      ))}
    </svg>
  );
}

export function MedalFigure() {
  return (
    <svg viewBox="0 0 535 267" className="w-full" aria-hidden>
      <path d="M57 140 30 236l45-12 40-52 40 52 45 12-27-96Z" className="fill-tomato" />
      <circle cx="115" cy="99" r="84" className="fill-lime stroke-bg" strokeWidth={9} />
      <path
        d="M94 71 119 54v88M92 142h54"
        fill="none"
        strokeWidth={17}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-ink"
      />
    </svg>
  );
}

const storeTones: Tone[] = ["sky", "lime", "pink", "tomato", "sky"];

export function StoresFigure() {
  return (
    <div className="pt-[2.5cqw]">
      <div className="grid grid-cols-5 gap-[2cqw]" aria-hidden>
        {storeTones.map((tone, index) => (
          <span
            key={index}
            className={cn("grid aspect-square place-items-center rounded-[3cqw]", toneFill[tone])}
          >
            <StoreIcon className="w-1/2" />
          </span>
        ))}
      </div>
      <p className="mt-[4cqw] font-hand text-[6.2cqw] leading-none whitespace-nowrap">
        5 local MSMEs helped me validate and shape it
      </p>
    </div>
  );
}
