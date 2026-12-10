/**
 * Photo slots (FI-013). Owner: Design Engineer.
 *
 * The one copy of the spec's "Photo placeholders" table. PhotoSlot reads it for
 * ratios and for which slots are optional; `pnpm check:photos` reads it to list
 * what is missing. A photo is a file `public/images/<ID>.<ext>`.
 *
 * This file has no imports and uses only erasable TypeScript, so Node can run it
 * directly for scripts/check-photos.ts.
 */

export type PhotoRatio = `${number}/${number}`;

export interface PhotoSpec {
  /** Where it appears on the site. */
  where: string;
  /** What Feevol should supply. */
  supply: string;
  ratio: PhotoRatio;
  /** Minimum size, as written in the spec. */
  minSize: string;
  /** Required photos block the production deploy when missing. */
  required: boolean;
}

const GALLERY_16_10 = { ratio: "16/10", minSize: "2000 wide", required: false } as const;
const GALLERY_4_3 = { ratio: "4/3", minSize: "2000 wide", required: false } as const;
const GALLERY_3_2 = { ratio: "3/2", minSize: "2000 wide", required: false } as const;
const COVER = { ratio: "16/10", minSize: "2400×1500", required: true } as const;

export const PHOTOS = {
  "IMG-01": {
    where: "Hero portrait (converted to dots at build)",
    supply: "Portrait, shoulders up, plain light background, even lighting",
    ratio: "4/5",
    minSize: "1600×2000",
    required: true,
  },
  "IMG-02": {
    where: "Frizko card and case study cover",
    supply: "Composite of key app screens",
    ...COVER,
  },
  "IMG-03": { where: "SolarScope PH cover", supply: "Results screen with map and score", ...COVER },
  "IMG-04": { where: "UP Siyasat cover", supply: "Repository home and a research page", ...COVER },
  "IMG-05": {
    where: "AwAir cover",
    supply: "Photo of the device, ideally installed outdoors",
    ...COVER,
  },
  "IMG-06": {
    where: "ProVision cover",
    supply: "Forecasting dashboard or supply network map",
    ...COVER,
  },
  "IMG-07": { where: "Frizko gallery", supply: "Design screens", ...GALLERY_16_10 },
  "IMG-08": { where: "Frizko gallery", supply: "Systems view", ...GALLERY_16_10 },
  "IMG-09": { where: "Frizko gallery", supply: "App in use", ...GALLERY_16_10 },
  "IMG-10": { where: "SolarScope PH gallery", supply: "Design screens", ...GALLERY_16_10 },
  "IMG-11": { where: "SolarScope PH gallery", supply: "Systems view", ...GALLERY_16_10 },
  "IMG-12": { where: "SolarScope PH gallery", supply: "App in use", ...GALLERY_16_10 },
  "IMG-13": { where: "UP Siyasat gallery", supply: "Design screens", ...GALLERY_16_10 },
  "IMG-14": { where: "UP Siyasat gallery", supply: "Systems view", ...GALLERY_16_10 },
  "IMG-15": { where: "UP Siyasat gallery", supply: "App in use", ...GALLERY_16_10 },
  "IMG-16": { where: "AwAir gallery", supply: "Device close-up", ...GALLERY_4_3 },
  "IMG-17": { where: "AwAir gallery", supply: "Board or wiring", ...GALLERY_4_3 },
  "IMG-18": { where: "AwAir gallery", supply: "Web app", ...GALLERY_4_3 },
  "IMG-19": { where: "ProVision gallery", supply: "Design screens", ...GALLERY_16_10 },
  "IMG-20": { where: "ProVision gallery", supply: "Systems view", ...GALLERY_16_10 },
  "IMG-21": { where: "ProVision gallery", supply: "App in use", ...GALLERY_16_10 },
  "IMG-22": {
    where: "About, community",
    supply: "Crowd at AWS Student Community Day Mindanao",
    ratio: "3/2",
    minSize: "2400×1600",
    required: true,
  },
  "IMG-23": {
    where: "About, community",
    supply: "You speaking at AWS Community Day Davao",
    ratio: "3/2",
    minSize: "2400×1600",
    required: true,
  },
  "IMG-24": {
    where: "Community case study cover",
    supply: "AWS Student Builder Group - UPMin team photo",
    ...COVER,
  },
  "IMG-25": {
    where: "About, recognition",
    supply: "Davao Startup Week nomination (event photo or certificate)",
    ratio: "4/3",
    minSize: "1600×1200",
    required: false,
  },
  "IMG-26": {
    where: "Blueprint example",
    supply: "Before-and-after screens from one project",
    ...GALLERY_16_10,
  },
  "IMG-27": { where: "Community case study gallery", supply: "Events", ...GALLERY_3_2 },
  "IMG-28": { where: "Community case study gallery", supply: "Workshops", ...GALLERY_3_2 },
  "IMG-29": { where: "Community case study gallery", supply: "Organising team", ...GALLERY_3_2 },
} as const satisfies Record<string, PhotoSpec>;

export type PhotoId = keyof typeof PHOTOS;

export const PHOTO_IDS = Object.keys(PHOTOS) as PhotoId[];

/** File types a photo may be supplied in. */
export const PHOTO_EXTENSIONS = ["jpg", "jpeg", "png", "webp", "avif"] as const;

export function isPhotoId(value: string): value is PhotoId {
  return Object.hasOwn(PHOTOS, value);
}

/** The slot a file in `public/images/` fills, or null when it fills none. */
export function photoIdFromFile(fileName: string): PhotoId | null {
  const match = /^(IMG-\d{2})\.([a-z0-9]+)$/i.exec(fileName);
  if (!match) return null;
  const [, id = "", extension = ""] = match;
  const known = (PHOTO_EXTENSIONS as readonly string[]).includes(extension.toLowerCase());
  return known && isPhotoId(id) ? id : null;
}

/** The file that fills `id`, picked from a directory listing. */
export function findPhotoFile(id: PhotoId, fileNames: readonly string[]): string | null {
  return fileNames.find((fileName) => photoIdFromFile(fileName) === id) ?? null;
}

/** "4/5" -> "4:5", the way the placeholder label and the spec write it. */
export function formatRatio(ratio: PhotoRatio): string {
  return ratio.replace("/", ":");
}

export interface PhotoReport {
  found: PhotoId[];
  missingRequired: PhotoId[];
  missingOptional: PhotoId[];
  /** Files in the folder that fill no slot (wrong name or type). */
  unknownFiles: string[];
}

/** Compares a listing of `public/images/` with the table. */
export function checkPhotos(fileNames: readonly string[]): PhotoReport {
  const present = new Set(fileNames.map(photoIdFromFile).filter((id) => id !== null));
  const missing = PHOTO_IDS.filter((id) => !present.has(id));
  return {
    found: PHOTO_IDS.filter((id) => present.has(id)),
    missingRequired: missing.filter((id) => PHOTOS[id].required),
    missingOptional: missing.filter((id) => !PHOTOS[id].required),
    unknownFiles: fileNames.filter(
      (fileName) => !fileName.startsWith(".") && photoIdFromFile(fileName) === null,
    ),
  };
}
