import { JSDOM } from "jsdom";
import type { ReactElement } from "react";
import { prerenderToNodeStream } from "react-dom/static";

/**
 * Renders a tree that contains async Server Components (PhotoSlot, the case study
 * template) to a detached document, the way the build prerenders it. Testing Library's
 * `render` cannot do this: it renders on the client, where async components do not work.
 *
 * Use it from a test file that runs in Node: put `// @vitest-environment node` at the top.
 */
export async function renderServer(element: ReactElement): Promise<HTMLElement> {
  const { prelude } = await prerenderToNodeStream(element);
  const chunks: Buffer[] = [];
  for await (const chunk of prelude) chunks.push(Buffer.from(chunk as Uint8Array));
  const html = Buffer.concat(chunks).toString("utf8");
  return new JSDOM(`<!doctype html><body>${html}</body>`).window.document.body;
}
