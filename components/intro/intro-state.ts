/**
 * The seam between the intro (FI-023) and everything that waits for it.
 *
 * While the intro overlay is playing, <html> carries `data-intro="playing"`. The
 * intro sets it before the first paint (an inline script, like the theme script)
 * and removes it when it ends or is skipped. No attribute means no intro: a return
 * visit, reduced motion, or no JavaScript.
 *
 * Who reads it today: the hero board (components/sections/Hero.module.css) pauses
 * its flicker under `html[data-intro="playing"]`, so the letters stay dark behind
 * the overlay and flicker in the moment the attribute goes away. That is CSS only;
 * a test keeps the selector in step with these constants.
 */
export const INTRO_ATTRIBUTE = "data-intro";
export const INTRO_PLAYING = "playing";
