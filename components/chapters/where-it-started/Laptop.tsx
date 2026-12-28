import Image from "next/image";

import type { Night } from "@/components/chapters/where-it-started/night";
import { photos } from "@/content/photos";
import type { Tone } from "@/lib/tone";
import { toneVar } from "@/lib/tone";

/** Bars of code: tone, indent and width, as a percentage of the screen. */
const codeLines: readonly [Tone, number, number][] = [
  ["pink", 0, 30],
  ["sky", 5.25, 48],
  ["lime", 5.25, 38],
  ["lime", 10.5, 52],
  ["lime", 10.5, 34],
  ["sky", 5.25, 24],
  ["pink", 0, 16],
];

/** Fills the night scene. Sizes are in cqw, a hundredth of the scene's width. */
export function Laptop({ night }: { night: Night }) {
  const { src, alt } = photos["hackathon-stage"];
  return (
    <>
      <div className="absolute top-[15.3%] left-[20.8%] h-[69.7%] w-[58.4%] rounded-[2cqw] border-[0.3cqw] border-[#85878f] bg-[#0b0b0d]">
        <div className="absolute inset-x-[1.1cqw] top-[1.1cqw] bottom-[2.1cqw] overflow-hidden rounded-[0.8cqw] bg-ink">
          <p
            aria-hidden={night.phase !== "sunset"}
            className="absolute inset-0 grid place-items-center font-hand text-[10.5cqw] leading-none text-white"
            style={{ opacity: night.idea }}
          >
            what if…?
          </p>
          <div aria-hidden>
            {codeLines.map(([tone, indent, width], line) => (
              <span
                key={line}
                className="absolute h-[4.4%] rounded-full"
                style={{
                  top: `${11 + line * 11.5}%`,
                  left: `${6 + indent}%`,
                  width: `${width}%`,
                  background: toneVar(tone),
                  opacity: night.code[line],
                }}
              />
            ))}
          </div>
          <div
            aria-hidden={night.phase !== "sunrise"}
            className="absolute inset-0"
            style={{ opacity: night.stage }}
          >
            <Image
              src={src}
              alt={alt}
              fill
              sizes="(min-width: 768px) 430px, 60vw"
              draggable={false}
              className="object-cover"
            />
          </div>
        </div>
      </div>
      <div
        aria-hidden
        className="absolute top-[85%] left-[14.3%] h-[6.2%] w-[71.4%] rounded-b-[3cqw] bg-linear-to-b from-[#e0e1e6] to-[#a6a8b0]"
      >
        <div className="mx-auto h-[36%] w-[18%] rounded-b-[1cqw] bg-[#85878f]" />
      </div>
    </>
  );
}
