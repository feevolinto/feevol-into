export type Stop<T> = { element: T; visited: boolean; distance: number };

/** For roaming with nothing new in view: the stop it left longest ago, never the one it is at. */
export function chooseReturn<T extends object>(
  elements: readonly T[],
  current: T | undefined,
  lastVisit: { get(element: T): number | undefined },
): T | undefined {
  return elements
    .filter((element) => element !== current)
    .toSorted((a, b) => (lastVisit.get(a) ?? 0) - (lastVisit.get(b) ?? 0))[0];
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
