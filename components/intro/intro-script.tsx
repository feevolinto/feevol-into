import { INTRO_ATTRIBUTE, INTRO_PLAYING } from "./intro-state";
import { INTRO_STORAGE_KEY } from "./intro-timing";

/**
 * Pre-paint intro script (FI-023). It runs in <head> before the first paint and
 * decides whether this visit gets the intro. If it does, it sets the "seen" flag and
 * puts `data-intro="playing"` on <html>, which shows the intro's cover and holds the
 * hero board's split-flap flip from the very first frame. A returning visitor gets no
 * attribute, so nothing flashes and none of the intro's code is loaded.
 *
 * The intro plays only when all of these hold:
 * - the page is the home page (the intro sits above the hero);
 * - the visitor has not asked for reduced motion (D-012);
 * - `localStorage` works and has no "fi:intro-seen". Any storage error skips the intro.
 *
 * Plain ES5, because it runs before any bundle. CSP: it must stay a plain inline
 * <script> with no hash and no nonce (see the comment in next.config.ts).
 */
export const introScriptSource =
  `(function(){try{if(location.pathname!=="/")return;` +
  `if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;` +
  `var k=${JSON.stringify(INTRO_STORAGE_KEY)};if(localStorage.getItem(k))return;` +
  `localStorage.setItem(k,"1");` +
  `document.documentElement.setAttribute(${JSON.stringify(INTRO_ATTRIBUTE)},${JSON.stringify(INTRO_PLAYING)})` +
  `}catch(e){}})()`;

/** Render once, inside <head>, in the root layout, after the theme script. */
export function IntroScript() {
  return <script dangerouslySetInnerHTML={{ __html: introScriptSource }} />;
}
