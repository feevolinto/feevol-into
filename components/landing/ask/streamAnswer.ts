/** The name of the highlight in globals.css that hides words not written yet. */
const UNWRITTEN = "unwritten";
const MEDIA = "img, svg, video, hr, input, .highlighter";
const WORD_MS = 34;
const MEDIA_MS = 110;
const SHORTEST = 700;
const LONGEST = 2200;
const FADE_MS = 320;

type Words = { node: Text; ends: number[]; from: number; to: number };

/** Small, with a background or border of its own, such as a pill: it comes as one piece. */
function isChip(element: Element) {
  const { height } = element.getBoundingClientRect();
  if (height > 96) return false;
  const { backgroundColor, borderTopWidth } = getComputedStyle(element);
  if (borderTopWidth !== "0px") return true;
  return backgroundColor !== "transparent" && !/(, |\/ )0\)$/.test(backgroundColor);
}

/**
 * Writes an answer that is already on the page: words appear one after the other, pictures fade in
 * when it gets to them. The words are only painted over, so the page does not change and can be
 * read out from the start. `caret` follows the last word. Returns a function that ends it at once.
 */
export function streamAnswer(answer: HTMLElement, caret: HTMLElement, onDone: () => void) {
  const canPaint = typeof Highlight !== "undefined" && "highlights" in CSS;
  const top = answer.getBoundingClientRect().top;
  const steps: ({ words: Text; ends: number[] } | { media: Element })[] = [];

  function collect(parent: Element) {
    for (const node of parent.childNodes) {
      if (node instanceof Text) {
        const ends = [...node.data.matchAll(/\S+/g)].map(
          ({ index, 0: word }) => index + word.length,
        );
        if (ends.length > 0) steps.push({ words: node, ends });
        continue;
      }
      if (!(node instanceof Element) || !node.checkVisibility({ visibilityProperty: true }))
        continue;
      const { left, right, top: start, width, height } = node.getBoundingClientRect();
      // Nobody sees the rest being written.
      const unseen = start - top > window.innerHeight || right < 0 || left > window.innerWidth;
      if (unseen && width > 0 && height > 0) continue;
      if (node.matches(MEDIA) || !canPaint || isChip(node)) steps.push({ media: node });
      else collect(node);
    }
  }
  collect(answer);

  const weigh = (step: (typeof steps)[number]) =>
    "media" in step ? MEDIA_MS : step.ends.length * WORD_MS;
  const natural = steps.reduce((sum, step) => sum + weigh(step), 0);
  const total = Math.min(LONGEST, Math.max(SHORTEST, natural));
  const pace = natural > 0 ? total / natural : 1;

  const animations: Animation[] = [];
  const texts: Words[] = [];
  let clock = 0;
  for (const step of steps) {
    const from = clock;
    clock += weigh(step) * pace;
    if ("words" in step) texts.push({ node: step.words, ends: step.ends, from, to: clock });
    else {
      animations.push(
        step.media.animate([{ opacity: 0 }, {}], {
          delay: from,
          duration: FADE_MS,
          easing: "cubic-bezier(0.23, 1, 0.32, 1)",
          fill: "backwards",
        }),
      );
    }
  }

  const ranges = texts.map(({ node }) => {
    const range = new Range();
    range.selectNodeContents(node);
    return range;
  });
  if (canPaint) CSS.highlights.set(UNWRITTEN, new Highlight(...ranges));

  let frame = 0;
  let next = 0;
  const start = performance.now();

  function write(now: number) {
    const time = now - start;
    let head: Range | undefined;
    for (; next < texts.length; next++) {
      const { node, ends, from, to } = texts[next]!;
      if (time < from) break;
      const written = Math.min(ends.length, Math.ceil(((time - from) / (to - from)) * ends.length));
      const end = Math.min(ends[written - 1] ?? 0, node.length);
      ranges[next]!.setStart(node, end);
      head = new Range();
      head.setStart(node, Math.max(0, end - 1));
      head.setEnd(node, end);
      if (written < ends.length) break;
    }
    const at = head?.getBoundingClientRect();
    if (at && at.height > 0) {
      const origin = caret.offsetParent!.getBoundingClientRect();
      caret.style.opacity = "1";
      caret.style.height = `${at.height * 0.8}px`;
      caret.style.transform = `translate(${at.right - origin.left + 3}px, ${at.top - origin.top + at.height * 0.1}px)`;
    }
    if (time < total + FADE_MS) frame = requestAnimationFrame(write);
    else finish();
  }

  function stop() {
    cancelAnimationFrame(frame);
    animations.forEach((animation) => animation.cancel());
    if (canPaint) CSS.highlights.delete(UNWRITTEN);
    caret.style.opacity = "0";
  }
  function finish() {
    stop();
    onDone();
  }

  frame = requestAnimationFrame(write);
  return stop;
}
