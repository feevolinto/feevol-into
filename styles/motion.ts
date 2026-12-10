/**
 * Motion tokens for JavaScript (the Motion library). They mirror `--duration-*`
 * and `--ease-*` in styles/globals.css; tests/unit/design-tokens.test.ts keeps the
 * two in step. Only `transform` and `opacity` animate.
 */

/** Durations in seconds, the unit Motion uses. */
export const duration = { fast: 0.15, base: 0.3, slow: 0.6 } as const;

type CubicBezier = readonly [number, number, number, number];

/** Cubic bezier control points. */
export const ease = {
  standard: [0.2, 0, 0, 1],
  takeoff: [0.6, 0, 0.2, 1],
} as const satisfies Record<string, CubicBezier>;
