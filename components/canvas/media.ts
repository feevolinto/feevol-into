import { CANVAS_QUERY } from "@/lib/media";

/**
 * When /about is a canvas. canvas.module.css repeats it, so the first paint already shows the
 * canvas landing. A browser that does not know `scripting` gets the stacked page.
 */
export const CANVAS_MEDIA = `${CANVAS_QUERY} and (scripting: enabled)`;
