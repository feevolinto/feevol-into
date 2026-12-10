/**
 * pnpm check:photos [--strict]
 *
 * Lists every photo slot from the spec that has no file in public/images/.
 * Default: warns and exits 0 (pull requests, previews). With --strict it exits 1
 * when a required photo is missing (the production deploy).
 *
 * Run by Node directly (`node scripts/check-photos.ts`), so it uses only erasable
 * TypeScript. The table lives in lib/photos.ts; it is loaded with a computed
 * import because tsconfig does not allow ".ts" in a static import path.
 */
import { readdirSync } from "node:fs";

const photosModule = new URL("../lib/photos.ts", import.meta.url).href;
const { PHOTOS, PHOTO_EXTENSIONS, checkPhotos, formatRatio } = (await import(
  photosModule
)) as typeof import("../lib/photos");

const strict = process.argv.includes("--strict");
const directory = new URL("../public/images/", import.meta.url);

let fileNames: string[] = [];
try {
  fileNames = readdirSync(directory);
} catch {
  // No folder means no photos yet.
}

const report = checkPhotos(fileNames);
const total = report.found.length + report.missingRequired.length + report.missingOptional.length;

const line = (id: keyof typeof PHOTOS) => {
  const photo = PHOTOS[id];
  return `  ${id}  ${photo.where}: ${photo.supply} (${formatRatio(photo.ratio)}, ${photo.minSize})`;
};

console.log(`Photos: ${report.found.length} of ${total} present in public/images/.`);

if (report.missingRequired.length > 0) {
  console.log(`\nMissing, required (${report.missingRequired.length}):`);
  for (const id of report.missingRequired) console.log(line(id));
}
if (report.missingOptional.length > 0) {
  console.log(`\nMissing, optional (${report.missingOptional.length}):`);
  for (const id of report.missingOptional) console.log(line(id));
}
if (report.unknownFiles.length > 0) {
  console.log(
    `\nFiles that fill no slot (expected IMG-01 to IMG-29 as ${PHOTO_EXTENSIONS.join(", ")}):`,
  );
  for (const fileName of report.unknownFiles) console.log(`  ${fileName}`);
}

if (report.missingRequired.length === 0) {
  console.log("\nAll required photos are present.");
} else if (strict) {
  console.error(
    `\ncheck:photos --strict failed: ${report.missingRequired.length} required photos are missing.`,
  );
  process.exitCode = 1;
} else {
  console.warn(
    `\nWarning: ${report.missingRequired.length} required photos are missing. This fails the production deploy (--strict).`,
  );
}
