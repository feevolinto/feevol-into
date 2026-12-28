import { DEFAULT_TAB, tabs } from "@/components/landing/ask/tabs";

const STYLE_ID = "first-paint";

/**
 * The page is static, so its HTML always shows Projects. This runs while the HTML is parsed and adds
 * one style sheet that lasts until React has caught up:
 * - for /?tab=notes it shows that answer from the first frame;
 * - for Projects it holds the pieces back, so the agents can place them.
 */
export const firstPaintScript = `(() => {
  const tab = new URLSearchParams(location.search).get("tab");
  const first = "${DEFAULT_TAB}";
  const tones = ${JSON.stringify(Object.fromEntries(tabs.map(({ id, tone }) => [id, tone])))};
  let css = "";
  if (tab !== first && Object.hasOwn(tones, tab)) {
    css = "#panel-" + first + "{display:none}#panel-" + tab + "{display:block}" +
      "#tab-" + first + "{background:var(--color-raise);color:var(--color-fg)}" +
      "#tab-" + tab + "{background:var(--color-" + tones[tab] + ");color:var(--color-" +
      (tones[tab] === "blue" ? "on-blue" : "ink") + ")}" +
      "#question{color:transparent}";
  } else if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    css = "[data-piece]{opacity:0}[data-build]{display:block}";
  }
  if (css) document.head.append(Object.assign(document.createElement("style"), { id: "${STYLE_ID}", textContent: css }));
})()`;

export function isFirstPaint(): boolean {
  return document.getElementById(STYLE_ID) !== null;
}

export function clearFirstPaint(): void {
  document.getElementById(STYLE_ID)?.remove();
}
