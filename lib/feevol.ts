export type Stop<T> = { element: T; lastVisit: number; away: number };

/** Screen pixels. Closer than this is no trip, so it only goes there when there is nothing else. */
const TRIP = 220;
/** Screen pixels. Farther than this would be a dash across the page. */
const REACH = 900;

/**
 * Where Feevol's cursor wanders next: any of the stops within reach that it left longest ago, never
 * the one it is at. Going for those some way off takes it round the page rather than along a row of
 * neighbours. With nothing in reach it goes to the nearest.
 */
export function chooseRoam<T>(
  stops: readonly Stop<T>[],
  current: T | undefined,
  random: () => number = Math.random,
): T | undefined {
  const others = stops.filter(({ element }) => element !== current);
  const inReach = others
    .filter(({ away }) => away <= REACH)
    .toSorted((a, b) => a.lastVisit - b.lastVisit);
  if (inReach.length === 0) return others.toSorted((a, b) => a.away - b.away)[0]?.element;
  const oldest = inReach.slice(0, Math.ceil(inReach.length / 2));
  const trips = oldest.filter(({ away }) => away >= TRIP);
  const choices = trips.length > 0 ? trips : oldest;
  return choices[Math.floor(random() * choices.length)]?.element;
}

/** How long a glide of so many screen pixels takes: a stroll, whatever the distance. */
export function glideTime(pixels: number): number {
  return Math.min(Math.max(pixels * 4, 1400), 3600);
}

export const FEEVOL_CALL = "feevol:call";
export type FeevolCall = { element: HTMLElement; words: string };

/** Has Feevol's cursor drop what it is doing, go to the element and say something there. */
export function callFeevol(element: HTMLElement, words: string) {
  window.dispatchEvent(new CustomEvent<FeevolCall>(FEEVOL_CALL, { detail: { element, words } }));
}
