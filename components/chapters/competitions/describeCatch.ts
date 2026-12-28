const WEIGHT = String.raw`(\d[\d.,]*)\s*(?:kg|kgs|kilos?|kilograms?)`;
const NAME_FIRST = new RegExp(String.raw`^(\D+?)[\s,]*${WEIGHT}$`, "i");
const WEIGHT_FIRST = new RegExp(String.raw`^${WEIGHT}\s+(?:of\s+)?(\D+)$`, "i");

/** Reads "fish, weight" in either order. Anything else is repeated as typed, not guessed at. */
export function describeCatch(text: string): string {
  const nameFirst = NAME_FIRST.exec(text);
  const weightFirst = WEIGHT_FIRST.exec(text);
  const [name, weight] = nameFirst
    ? [nameFirst[1], nameFirst[2]]
    : [weightFirst?.[2], weightFirst?.[1]];
  if (!name || !weight) return `Your catch: ${text}`;
  return `${weight} kg of ${name.toLowerCase()}, needs cold storage`;
}
