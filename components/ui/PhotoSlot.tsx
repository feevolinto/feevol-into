import Image from "next/image";

import { listPhotoFiles, photoBlurDataURL } from "@/lib/photo-files";
import { showTodos } from "@/lib/content/todo";
import { findPhotoFile, formatRatio, type PhotoId, type PhotoRatio, PHOTOS } from "@/lib/photos";

/**
 * PhotoSlot (FI-013): the only way a photo gets onto the site.
 *
 *   <PhotoSlot id="IMG-01" ratio="4/5" label="Hero portrait" alt={…} />
 *
 * If `public/images/<id>.(jpg|jpeg|png|webp|avif)` exists it renders that photo
 * with next/image, filling a box of the given ratio. If not, it renders a striped
 * placeholder in a box of exactly the same size with the label
 * "IMG-01 · Hero portrait · 4:5". The box is sized by its parent's width and the
 * ratio alone, so nothing shifts when a photo arrives: drop the file in.
 *
 * An empty optional slot shows its placeholder when `showTodos()` is true
 * (previews, `next dev`, tests, NEXT_PUBLIC_SHOW_TODOS=1) and renders nothing
 * otherwise, the one switch from D-030. Optional means "not required in the
 * spec's table" unless the `optional` prop says otherwise.
 *
 * This is an async Server Component (it reads the folder and makes the blur
 * placeholder at build time). Render it from Server Components only; pass it into
 * a Client Component as `children` if one needs to wrap it.
 */

export interface PhotoSlotProps {
  id: PhotoId;
  /** Short name for the placeholder, and the fallback alt text. From `content/`. */
  label: string;
  /** Box ratio as "w/h". Defaults to the ratio in the spec's table for this ID. */
  ratio?: PhotoRatio;
  /** Alt text for the real photo, from `content/`. Use "" for a decorative photo. */
  alt?: string;
  /** Hide the slot in production while it has no photo. Default: not required in the spec. */
  optional?: boolean;
  /** next/image `sizes`. Set it to the slot's real width to avoid oversized downloads. */
  sizes?: string;
  /** Load eagerly: only for a photo that is visible before scrolling. */
  priority?: boolean;
  className?: string;
}

const STRIPES =
  "repeating-linear-gradient(135deg, var(--surface-muted) 0 0.75rem, var(--border) 0.75rem 1.5rem)";

export async function PhotoSlot({
  id,
  label,
  ratio = PHOTOS[id].ratio,
  alt,
  optional = !PHOTOS[id].required,
  sizes = "(min-width: 64rem) 50vw, 100vw",
  priority = false,
  className,
}: PhotoSlotProps) {
  const fileName = findPhotoFile(id, listPhotoFiles());

  if (!fileName && optional && !showTodos()) return null;

  const box = ["relative w-full overflow-hidden", className].filter(Boolean).join(" ");
  const aspectRatio = ratio.replace("/", " / ");

  if (!fileName) {
    return (
      <div
        className={`${box} flex items-center justify-center bg-surface-muted p-3`}
        style={{ aspectRatio, backgroundImage: STRIPES }}
        data-photo-slot={id}
        data-state="placeholder"
      >
        <p className="rounded-control bg-surface px-3 py-1 text-center label-mono text-ink-muted">
          {id} · {label} · {formatRatio(ratio)}
        </p>
      </div>
    );
  }

  const blurDataURL = await photoBlurDataURL(fileName);

  return (
    <div
      className={`${box} bg-surface-muted`}
      style={{ aspectRatio }}
      data-photo-slot={id}
      data-state="photo"
    >
      <Image
        src={`/images/${fileName}`}
        alt={alt ?? label}
        fill
        sizes={sizes}
        priority={priority}
        placeholder={blurDataURL ? "blur" : "empty"}
        blurDataURL={blurDataURL}
        className="object-cover"
      />
    </div>
  );
}
