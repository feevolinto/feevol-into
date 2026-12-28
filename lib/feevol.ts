export type Stop<T> = { element: T; visited: boolean; distance: number };

export type RoamStop<T> = { element: T; lastVisit: number; away: number };

/** Screen pixels. Closer than this is no trip, so it only goes there when there is nothing else. */
const TRIP = 220;

/**
 * For roaming: any of the stops it left longest ago, never the one it is at. Going for those some
 * way off takes it across the page rather than along a row of neighbours.
 */
export function chooseRoam<T>(
  stops: readonly RoamStop<T>[],
  current: T | undefined,
  random: () => number = Math.random,
): T | undefined {
  const others = stops
    .filter(({ element }) => element !== current)
    .toSorted((a, b) => a.lastVisit - b.lastVisit);
  const oldest = others.slice(0, Math.ceil(others.length / 2));
  const trips = oldest.filter(({ away }) => away >= TRIP);
  const choices = trips.length > 0 ? trips : oldest;
  return choices[Math.floor(random() * choices.length)]?.element;
}

/**
 * Where Feevol's cursor goes next: the new stop nearest the middle of the screen. With nothing new
 * it stays, unless the stop it is at has gone out of view.
 */
export function chooseStop<T>(stops: readonly Stop<T>[], current: T | undefined): T | undefined {
  const byDistance = stops.toSorted((a, b) => a.distance - b.distance);
  const fresh = byDistance.find(({ visited }) => !visited);
  if (fresh) return fresh.element;
  if (stops.some(({ element }) => element === current)) return undefined;
  return byDistance[0]?.element;
}
