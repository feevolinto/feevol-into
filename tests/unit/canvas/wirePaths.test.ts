import { expect, test } from "vitest";

import { ANCHORED_MS, GRAB_MS, arrowPath, tipAt, wireTo } from "@/components/canvas/wirePaths";
import { chapters } from "@/content/chapters";

test.each(chapters.map(({ id }, index) => [id, index] as const))(
  "the arrow to %s is pulled from its start and ends on its anchor",
  (_, index) => {
    const wire = wireTo(index);
    expect(tipAt(wire, 0)).toEqual(wire.start);
    expect(tipAt(wire, GRAB_MS)).toEqual(wire.start);
    expect(tipAt(wire, ANCHORED_MS)).toEqual(wire.end);
    // What is dragged and what stays are the same arrow.
    expect(arrowPath(wire, tipAt(wire, ANCHORED_MS + 1000))).toBe(arrowPath(wire));
  },
);
