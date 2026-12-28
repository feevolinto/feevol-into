import Image from "next/image";

import { PhotoPop } from "@/components/ui/PhotoPop";
import { photos } from "@/content/photos";

const line = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 3.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/** Takes the height of a capital in the line; the picture and the doodles overhang it. */
export function PortraitChip() {
  const { src, width, height, alt } = photos.portrait;
  return (
    <span
      data-feevol-home
      className="relative inline-block h-[0.7em] w-[1.42em] enter [--delay:180ms] [--from-y:-0.35em]"
    >
      <PhotoPop
        label="Spin Feevol’s photo"
        className="absolute inset-x-0 top-1/2 h-[1.03em] -translate-y-1/2 -rotate-4 rounded-[0.25em]"
        photoClassName="rounded-[0.25em] border-[0.047em] border-raise bg-sky"
      >
        <Image
          src={src}
          width={width}
          height={height}
          alt={alt}
          sizes="180px"
          preload
          className="absolute top-[2%] left-[4%] w-[94%] max-w-none"
        />
      </PhotoPop>
      <span
        aria-hidden
        className="absolute right-[89%] bottom-[178%] -rotate-8 font-hand text-[0.36em] leading-none"
      >
        that’s me!
      </span>
      <svg
        aria-hidden
        viewBox="0 0 72 56"
        className="absolute bottom-[142%] left-[18%] w-[40%]"
        {...line}
      >
        <path d="M2 7C22 1 44 5 43 16 42 27 25 33 21 25 17 16 38 6 50 14 59 20 60 36 59 52" />
        <path d="M47 41 59 53 67 39" />
      </svg>
      <svg
        aria-hidden
        viewBox="0 0 68 38"
        className="absolute bottom-[122%] left-[69%] w-[37%]"
        {...line}
      >
        <path d="M3 18 9 34M31 3V26M65 14 53 34" />
      </svg>
    </span>
  );
}
