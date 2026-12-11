import { INTRO_ATTRIBUTE, INTRO_PLAYING } from "./intro-state";

/**
 * Pre-paint intro script (FI-023). It runs in <head> before the first paint and
 * decides whether this page load gets the intro. If it does, it puts
 * `data-intro="playing"` on <html>, which shows the intro's cover and holds the hero
 * board's split-flap flip from the very first frame. Without the attribute nothing
 * flashes and none of the intro's code is loaded.
 *
 * The intro plays on every full load of the home page, reloads included (Feevol's
 * request, 2026-12-12; it used to play once per browser). It is skipped when:
 * - the page is not the home page (the intro sits above the hero);
 * - the visitor has asked for reduced motion (D-012).
 * Client-side navigation back to "/" does not replay it: this script runs only on a
 * full page load.
 *
 * Plain ES5, because it runs before any bundle. CSP: it must stay a plain inline
 * <script> with no hash and no nonce (see the comment in next.config.ts).
 */
export const introScriptSource =
  `(function(){try{if(location.pathname!=="/")return;` +
  `if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;` +
  `document.documentElement.setAttribute(${JSON.stringify(INTRO_ATTRIBUTE)},${JSON.stringify(INTRO_PLAYING)})` +
  `}catch(e){}})()`;

/** Render once, inside <head>, in the root layout, after the theme script. */
export function IntroScript() {
  return <script dangerouslySetInnerHTML={{ __html: introScriptSource }} />;
}
