import { CHAPTER_SIZE } from "@/content/chapters";

/** One thing the agents place: an element of the chapter and its box in world units. */
export type Piece = {
  element: Element;
  x: number;
  y: number;
  width: number;
  height: number;
  /** Text is sketched as a solid bar, everything else as a dashed box. */
  text: boolean;
};

const NOT_TEXT = "img, svg, button, input, textarea";

/**
 * Reads a chapter's pieces from the page, so chapters need not describe themselves. A wrapper
 * round most of the chapter, or one without a size, counts as its children.
 */
export function measurePieces(box: Element): Piece[] {
  const origin = box.getBoundingClientRect();
  const scale = origin.width / CHAPTER_SIZE.width || 1;

  function collect(parent: Element): Piece[] {
    return [...parent.children].flatMap((element) => {
      const rect = element.getBoundingClientRect();
      const width = rect.width / scale;
      const height = rect.height / scale;
      const isWrapper = width * height > (CHAPTER_SIZE.width * CHAPTER_SIZE.height) / 3;
      const hasParts = element instanceof HTMLElement && element.childElementCount > 0;
      if ((isWrapper || width < 2 || height < 2) && hasParts) return collect(element);
      if (width < 2 || height < 2) return [];
      return {
        element,
        x: (rect.x - origin.x) / scale,
        y: (rect.y - origin.y) / scale,
        width,
        height,
        text: !element.matches(NOT_TEXT) && !element.querySelector(NOT_TEXT),
      };
    });
  }
  return collect(box);
}
