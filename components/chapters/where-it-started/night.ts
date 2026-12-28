export type NightPhase = "sunset" | "midnight" | "sunrise";

/** 0 before `from`, 1 after `to`, and a straight line between. */
function ramp(value: number, from: number, to: number): number {
  return Math.min(1, Math.max(0, (value - from) / (to - from)));
}

export const CODE_LINES = 7;

/** Everything the scene shows at a slider value from 0 (sunset) to 100 (sunrise). 0 to 1 each. */
export function nightAt(value: number) {
  const time = value / 100;
  const phase: NightPhase = time < 1 / 3 ? "sunset" : time <= 2 / 3 ? "midnight" : "sunrise";
  const dark = 1 - Math.abs(2 * time - 1);
  return {
    phase,
    /** The second half: the sun is back, on the other side. */
    morning: time > 0.5,
    dark,
    sun: 1 - ramp(dark, 0.5, 0.9),
    moon: ramp(dark, 0.4, 0.8),
    idea: 1 - ramp(time, 0.24, 0.32),
    code: Array.from({ length: CODE_LINES }, (_, line) =>
      ramp(time, 0.32 + line * 0.02, 0.36 + line * 0.02),
    ),
    stage: ramp(time, 0.62, 0.7),
  };
}

export type Night = ReturnType<typeof nightAt>;
