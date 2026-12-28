export type Stop<T> = { element: T; visited: boolean; distance: number };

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
