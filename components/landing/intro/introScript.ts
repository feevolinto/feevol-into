/**
 * Runs in <head>, so the intro is there from the first paint. It plays when the site is opened or
 * reloaded at its front door, not on links to one answer, on going back, or on moves within the
 * site. While <html> has data-intro="on" the page's own entrances wait. Any press, key or scroll
 * skips it, and without JavaScript there is none.
 */
export const introScript = `(() => {
  const root = document.documentElement;
  const arrived = performance.getEntriesByType("navigation")[0];
  if (location.pathname !== "/" || location.hash || new URLSearchParams(location.search).has("tab")) return;
  if (arrived && arrived.type === "back_forward") return;
  const skips = ["pointerdown", "keydown", "wheel", "touchmove"];
  root.dataset.intro = "on";
  function end() {
    if (root.dataset.intro !== "on") return;
    root.dataset.intro = "out";
    skips.forEach((type) => removeEventListener(type, end));
    removeEventListener("animationend", played);
    setTimeout(() => delete root.dataset.intro, 450);
  }
  function played(event) {
    if (event.animationName === "intro-hold") end();
  }
  skips.forEach((type) => addEventListener(type, end, { passive: true }));
  addEventListener("animationend", played);
  setTimeout(end, 6000);
})()`;
