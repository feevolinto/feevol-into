export const MAX_TILT = 10;

/**
 * Lifts the side of the card under the pointer towards the viewer. x and y run from 0 to 1 across
 * the card. The angle grows with the distance from the middle and never passes MAX_TILT.
 */
export function tiltTransform(x: number, y: number): string {
  const right = 2 * x - 1;
  const down = 2 * y - 1;
  const degrees = Math.min(1, Math.hypot(right, down)) * MAX_TILT;
  return `perspective(1200px) rotate3d(${down.toFixed(3)}, ${(-right).toFixed(3)}, 0, ${degrees.toFixed(2)}deg) scale(1.05)`;
}
