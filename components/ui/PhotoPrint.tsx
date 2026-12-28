import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";

import { type PhotoId, photos } from "@/content/photos";
import { cn } from "@/lib/cn";

type PhotoPrintProps = {
  photo: PhotoId;
  /** The image's rendered width, as in <Image sizes>. */
  sizes: string;
  /** "photo" has a thin white edge and its caption below. "print" is an instant print. */
  frame?: "photo" | "print";
  caption?: ReactNode;
  /** Degrees. Uses the `rotate` property, so callers stay free to use translate and scale. */
  rotation?: number;
  /** Set it for a picture visible on load. */
  preload?: boolean;
  /** Width and position. The caption is 1.5 times the font size set here. */
  className?: string;
  /** Crops the picture, for example "aspect-square". The default is its own shape. */
  imageClassName?: string;
};

export function PhotoPrint({
  photo,
  sizes,
  frame = "photo",
  caption,
  rotation = 0,
  preload,
  className,
  imageClassName,
}: PhotoPrintProps) {
  const { src, width, height, alt } = photos[photo];
  const print = frame === "print";
  return (
    <figure
      data-feevol
      className={cn(
        "rotate-(--rotation) enter-view",
        print && "rounded-md bg-white p-3 text-ink shadow-lg shadow-ink/25",
        className,
      )}
      style={{ "--rotation": `${rotation}deg` } as CSSProperties}
    >
      <Image
        src={src}
        width={width}
        height={height}
        alt={alt}
        sizes={sizes}
        preload={preload}
        draggable={false}
        className={cn(
          "w-full object-cover",
          print
            ? "rounded-xs"
            : "rounded-xl border-4 border-white bg-white shadow-lg shadow-ink/25",
          imageClassName,
        )}
      />
      {caption && (
        <figcaption
          className={cn(
            "font-hand text-[1.5em] leading-tight",
            print ? "pt-2 text-center" : "px-3 pt-2",
          )}
        >
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
