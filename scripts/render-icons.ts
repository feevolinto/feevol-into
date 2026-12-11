/**
 * node scripts/render-icons.ts
 *
 * Renders app/icon.svg (the site icon, FI-019) to the two files browsers still ask for:
 * - app/favicon.ico: 16, 32 and 48px PNG entries in one .ico, so /favicon.ico is not a 404;
 * - app/apple-icon.png: 180px, a full square with no transparency (iOS rounds the corners).
 *
 * The outputs are committed. Run this after changing app/icon.svg and commit all three
 * files together; nothing runs it during `next build`. Node runs this file directly,
 * so it uses only erasable TypeScript and no path alias.
 */
import { readFileSync, writeFileSync } from "node:fs";

import sharp from "sharp";

const ICO_SIZES = [16, 32, 48];
const APPLE_SIZE = 180;

const file = (name: string) => new URL(`../app/${name}`, import.meta.url);
const svg = readFileSync(file("icon.svg"));

/** An .ico is a 6-byte header, one 16-byte entry per image, then the images (PNG is allowed). */
function ico(images: { size: number; png: Buffer }[]): Buffer {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(images.length, 4);

  let offset = header.length + 16 * images.length;
  const entries = images.map(({ size, png }) => {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size, 0); // width
    entry.writeUInt8(size, 1); // height
    entry.writeUInt16LE(1, 4); // colour planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(png.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += png.length;
    return entry;
  });
  return Buffer.concat([header, ...entries, ...images.map((image) => image.png)]);
}

const images = await Promise.all(
  ICO_SIZES.map(async (size) => ({
    size,
    png: await sharp(svg, { density: 400 })
      .resize(size, size)
      .png({ compressionLevel: 9 })
      .toBuffer(),
  })),
);
writeFileSync(file("favicon.ico"), ico(images));

// The tile's corner radius and its colour are read from the SVG, so this file holds no colour.
const tile = /<rect[^>]*\brx="(\d+)"[^>]*\bfill="(#[0-9a-f]{6})"/i.exec(svg.toString("utf8"));
if (!tile) throw new Error("app/icon.svg: expected a <rect> with rx and fill for the tile");
const [whole, radius, background] = tile;
const square = svg.toString("utf8").replace(whole, whole.replace(`rx="${radius}"`, 'rx="0"'));
await sharp(Buffer.from(square), { density: 600 })
  .resize(APPLE_SIZE, APPLE_SIZE)
  .flatten({ background })
  .png({ compressionLevel: 9 })
  .toFile(file("apple-icon.png").pathname);

console.log(
  `Wrote app/favicon.ico (${ICO_SIZES.join(", ")}px) and app/apple-icon.png (${APPLE_SIZE}px).`,
);
