import { PhotoPrint } from "@/components/ui/PhotoPrint";
import type { PhotoId } from "@/content/photos";

/** Front, back right, back left, in percent of the box. */
const slots = [
  { left: 1.5, top: 37, width: 76.5, rotation: -3, z: 2 },
  { left: 23, top: 28.5, width: 72.5, rotation: 6, z: 1 },
  { left: 15.5, top: 5, width: 72.5, rotation: -5, z: 0 },
];

/** A part's photos, overlapping. With two, the top quarter of the box stays empty. */
export function PartPhotos({ photos }: { photos: readonly PhotoId[] }) {
  return (
    <div className="relative isolate aspect-[370/305]">
      {photos.map((photo, index) => {
        const slot = slots[index];
        if (!slot) return null;
        const { left, top, width, rotation, z } = slot;
        return (
          <div
            key={photo}
            className="absolute"
            style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, zIndex: z }}
          >
            <PhotoPrint
              photo={photo}
              sizes="340px"
              rotation={rotation}
              imageClassName="aspect-3/2"
            />
          </div>
        );
      })}
    </div>
  );
}
