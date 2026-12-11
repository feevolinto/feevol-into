import { describe, expect, it } from "vitest";

import {
  activeSectionIndex,
  dashOffset,
  markerProgress,
  maxScroll,
  planePose,
  scrollProgress,
  TAKEOFF_START,
  takeoffProgress,
} from "@/components/runway/runway-math";

const PAGE = 6000;
const VIEW = 900;

describe("scrollProgress", () => {
  it("runs from 0 at the top to 1 at the bottom", () => {
    expect(scrollProgress(0, PAGE, VIEW)).toBe(0);
    expect(scrollProgress(2550, PAGE, VIEW)).toBe(0.5);
    expect(scrollProgress(5100, PAGE, VIEW)).toBe(1);
  });

  it("stays inside 0 to 1 when the browser overscrolls", () => {
    expect(scrollProgress(-80, PAGE, VIEW)).toBe(0);
    expect(scrollProgress(5300, PAGE, VIEW)).toBe(1);
  });

  it("is 0 for a page that cannot scroll", () => {
    expect(maxScroll(700, VIEW)).toBe(0);
    expect(scrollProgress(0, 700, VIEW)).toBe(0);
    expect(scrollProgress(0, VIEW, VIEW)).toBe(0);
  });
});

describe("markerProgress", () => {
  it("is the progress at which the section's top reaches the top of the viewport", () => {
    expect(markerProgress(0, PAGE, VIEW)).toBe(0);
    expect(markerProgress(1020, PAGE, VIEW)).toBeCloseTo(0.2);
    for (const top of [0, 944, 2210, 3500]) {
      expect(markerProgress(top, PAGE, VIEW)).toBe(scrollProgress(top, PAGE, VIEW));
    }
  });

  it("puts a section that cannot reach the top at the end of the runway", () => {
    expect(markerProgress(5600, PAGE, VIEW)).toBe(1);
  });
});

describe("activeSectionIndex", () => {
  const sections = [
    { top: 0, bottom: 900 },
    { top: 900, bottom: 2400 },
    { top: 2500, bottom: 6000 },
  ];

  it("is the section crossing the middle of the viewport", () => {
    expect(activeSectionIndex(sections, 0, VIEW)).toBe(0);
    expect(activeSectionIndex(sections, 449, VIEW)).toBe(0);
    expect(activeSectionIndex(sections, 450, VIEW)).toBe(1);
    expect(activeSectionIndex(sections, 2100, VIEW)).toBe(2);
    expect(activeSectionIndex(sections, 5100, VIEW)).toBe(2);
  });

  it("picks the nearest section in a gap and past either end", () => {
    expect(activeSectionIndex(sections, 1960, VIEW)).toBe(1); // middle 2410
    expect(activeSectionIndex(sections, 2040, VIEW)).toBe(2); // middle 2490
    expect(activeSectionIndex([{ top: 600, bottom: 900 }], 0, 400)).toBe(0);
    expect(activeSectionIndex(sections, 9000, VIEW)).toBe(2);
  });

  it("is -1 when the page has no sections", () => {
    expect(activeSectionIndex([], 0, VIEW)).toBe(-1);
  });
});

describe("takeoffProgress", () => {
  it("starts at 92% and ends at the bottom", () => {
    expect(TAKEOFF_START).toBe(0.92);
    expect(takeoffProgress(0.5)).toBe(0);
    expect(takeoffProgress(0.92)).toBe(0);
    expect(takeoffProgress(0.96)).toBeCloseTo(0.5);
    expect(takeoffProgress(1)).toBe(1);
  });
});

describe("planePose", () => {
  const base = { trackLength: 700, exitDistance: 120, reducedMotion: false, restProgress: 0 };

  it("matches scroll progress exactly on the ground", () => {
    for (const progress of [0, 0.01, 0.137, 0.25, 0.5, 0.75, 0.9, 0.92]) {
      const pose = planePose({ ...base, progress });
      expect(pose.offset / base.trackLength).toBeCloseTo(progress, 10);
      expect(pose).toMatchObject({ tilt: 0, scale: 1, opacity: 1 });
    }
  });

  it("tilts to -12 degrees and leaves the track past 92%", () => {
    const early = planePose({ ...base, progress: 0.93 });
    expect(early.tilt).toBeLessThan(0);
    expect(early.tilt).toBeGreaterThan(-12);

    const mid = planePose({ ...base, progress: 0.96 });
    expect(mid.tilt).toBe(-12);
    expect(mid.scale).toBeGreaterThan(1);

    const end = planePose({ ...base, progress: 1 });
    expect(end.tilt).toBe(-12);
    expect(end.offset).toBe(base.trackLength + base.exitDistance);
    expect(end.opacity).toBe(1);
  });

  it("is a function of scroll only, so scrolling back reverses the take-off", () => {
    const up = [0.9, 0.93, 0.96, 1].map((progress) => planePose({ ...base, progress }));
    const down = [1, 0.96, 0.93, 0.9].map((progress) => planePose({ ...base, progress })).reverse();
    expect(down).toEqual(up);
    for (let i = 1; i < up.length; i += 1) {
      expect(up[i]?.offset).toBeGreaterThan(up[i - 1]?.offset ?? Infinity);
    }
  });

  it("with reduced motion rests on the active marker and fades instead of taking off", () => {
    const reduced = { ...base, reducedMotion: true, restProgress: 0.4 };
    const a = planePose({ ...reduced, progress: 0.41 });
    const b = planePose({ ...reduced, progress: 0.58 });
    expect(a.offset).toBe(0.4 * 700);
    expect(b).toEqual(a); // it does not glide between markers

    const fading = planePose({ ...reduced, progress: 0.96, restProgress: 1 });
    expect(fading).toMatchObject({ offset: 700, tilt: 0, scale: 1 });
    expect(fading.opacity).toBeCloseTo(0.5);
    expect(planePose({ ...reduced, progress: 1, restProgress: 1 }).opacity).toBe(0);
  });
});

describe("dashOffset", () => {
  it("moves the dashes up with the scroll and wraps every unit", () => {
    expect(dashOffset(0, 48)).toBe(0);
    expect(dashOffset(10, 48)).toBe(-10);
    expect(dashOffset(48, 48)).toBe(0);
    expect(dashOffset(100, 48)).toBe(-4);
    expect(dashOffset(-10, 48)).toBe(-38);
  });
});
