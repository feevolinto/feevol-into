// @vitest-environment node
import sharp from "sharp";
import { expect, test } from "vitest";

import { photos } from "@/content/photos";

test.each(Object.entries(photos))("%s exists and has the size it claims", async (_, photo) => {
  const { width, height } = await sharp(`public${photo.src}`).metadata();
  expect({ width, height }).toEqual({ width: photo.width, height: photo.height });
});
