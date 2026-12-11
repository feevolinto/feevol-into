/**
 * The seam between the intro (FI-023) and everything that waits for it.
 *
 * While the intro overlay is playing, <html> carries `data-intro="playing"`. The
 * intro sets it before the first paint (an inline script, like the theme script)
 * and removes it when it ends or is skipped. No attribute means no intro: a return
 * visit, reduced motion, or no JavaScript.
 *
 * Who reads it today:
 * - the hero board's split-flap rows (components/ui/SplitFlap.module.css) pause
 *   their flaps under `html[data-intro="playing"]`, so the tiles stay on their
 *   scrambled start behind the overlay and flip into place the moment the attribute
 *   goes away. That is CSS only; a hero test keeps the selector in step with these
 *   constants.
 * - the hero's role row (components/sections/HeroRoleRotator.tsx) does not start its
 *   timer until the attribute goes, so the board arrives on the first role.
 */
export const INTRO_ATTRIBUTE = "data-intro";
export const INTRO_PLAYING = "playing";
