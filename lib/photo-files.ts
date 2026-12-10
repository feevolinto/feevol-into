import { readdirSync } from "node:fs";
import { join } from "node:path";

import sharp from "sharp";

/**
 * File access for PhotoSlot (FI-013). Server only: it reads `public/images/` and
 * makes blur placeholders with sharp. Never import it from a Client Component.
 */

export const PHOTO_DIR = join(process.cwd(), "public", "images");

let cachedListing: string[] | null = null;

/** File names in `public/images/`. Read once per production build, fresh in dev. */
export function listPhotoFiles(): string[] {
  if (cachedListing && process.env.NODE_ENV === "production") return cachedListing;
  try {
    cachedListing = readdirSync(PHOTO_DIR);
  } catch {
    cachedListing = [];
  }
  return cachedListing;
}

const blurCache = new Map<string, Promise<string | undefined>>();

/** A tiny blurred copy of the photo as a data URL, or undefined if it can't be read. */
export function photoBlurDataURL(fileName: string): Promise<string | undefined> {
  let pending = blurCache.get(fileName);
  if (!pending) {
    pending = sharp(join(PHOTO_DIR, fileName))
      .resize(16, 16, { fit: "inside" })
      .webp({ quality: 40 })
      .toBuffer()
      .then((buffer) => `data:image/webp;base64,${buffer.toString("base64")}`)
      .catch(() => undefined);
    blurCache.set(fileName, pending);
  }
  return pending;
}
