import { DAWN_START_HOUR, NIGHT_START_HOUR, THEME_ATTRIBUTE, THEME_STORAGE_KEY } from "@/lib/theme";

/**
 * Pre-paint theme script (FI-011). It runs in <head> before the first paint and
 * sets `data-theme` on <html>, so the page never flashes the wrong theme.
 *
 * It is the same rule as `resolveTheme()` in lib/theme.ts, written out as plain
 * ES5 because it runs before any bundle loads; tests/unit/theme.test.tsx checks
 * the two agree for every hour and every stored value. A storage error is
 * swallowed and the hour decides.
 *
 * CSP: this must stay a plain inline <script> with no hash and no nonce (see the
 * comment in next.config.ts).
 */
export const themeScriptSource =
  `(function(){var t;try{t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})}catch(e){}` +
  `if(t!=="dawn"&&t!=="night"){var h=new Date().getHours();` +
  `t=h>=${DAWN_START_HOUR}&&h<${NIGHT_START_HOUR}?"dawn":"night"}` +
  `document.documentElement.setAttribute(${JSON.stringify(THEME_ATTRIBUTE)},t)})()`;

/** Render once, inside <head>, in the root layout. <html> needs suppressHydrationWarning. */
export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: themeScriptSource }} />;
}
