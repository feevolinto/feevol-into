export type ChapterProps = {
  /**
   * "canvas": the chapter fills a 1560 x 1000 box in world units and may place pieces absolutely.
   * "stacked": a normal responsive section.
   */
  layout: "canvas" | "stacked";
  /** False until the chapter is shown. Autoplay must wait for true. */
  built: boolean;
};
