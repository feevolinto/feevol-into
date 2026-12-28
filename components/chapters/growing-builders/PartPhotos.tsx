"use client";

import { useState } from "react";

import { PhotoPrint } from "@/components/ui/PhotoPrint";
import type { PhotoId } from "@/content/photos";
import { cn } from "@/lib/cn";

/** Front, back right, back left: the photo's middle in hundredths of the box's width. */
const slots = [
  { x: 39.75, y: 57, scale: 1, rotation: -3, z: 2 },
  { x: 59.25, y: 48.5, scale: 0.95, rotation: 6, z: 1 },
  { x: 51.75, y: 29, scale: 0.95, rotation: -5, z: 0 },
];

type PartPhotosProps = {
  photos: readonly PhotoId[];
  label: string;
  /** False while another part's photos are the ones showing. */
  active: boolean;
};

/**
 * A part's photos, overlapping. Each time the pointer comes onto the pile, or on a tap or a key,
 * the front one goes to the back. With two photos the top quarter of the box stays empty.
 */
export function PartPhotos({ photos, label, active }: PartPhotosProps) {
  const [front, setFront] = useState(0);
  const next = () => setFront((current) => (current + 1) % photos.length);

  return (
    <div
      className={cn(
        "@container relative isolate aspect-[370/305]",
        active && "pointer-events-auto",
      )}
    >
      {photos.map((photo, index) => {
        const slot = slots[(index - front + photos.length) % photos.length];
        if (!slot) return null;
        const { x, y, scale, rotation, z } = slot;
        return (
          <div
            key={photo}
            className="absolute top-0 left-0 w-[76.5%] transition-transform duration-300 ease-enter"
            style={{
              transform: `translate(${x}cqw, ${y}cqw) translate(-50%, -50%) rotate(${rotation}deg) scale(${scale})`,
              zIndex: z,
            }}
          >
            <PhotoPrint photo={photo} sizes="360px" imageClassName="aspect-3/2" />
          </div>
        );
      })}
      {/* The pointer is watched on a box that stays put, so moving photos cannot set it off again. */}
      <button
        type="button"
        aria-label={`Next photo: ${label}`}
        onPointerEnter={(event) => event.pointerType !== "touch" && next()}
        onClick={next}
        className={cn(
          "absolute inset-x-0 bottom-0 z-3 rounded-xl",
          photos.length === 2 ? "top-[28%]" : "top-[5%]",
        )}
      />
    </div>
  );
}
