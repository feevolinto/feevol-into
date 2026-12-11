/**
 * Geometry and validation for `<SystemsMap>`. Pure functions, no React, so they are easy
 * to test. All lengths are SVG user units; the diagram is drawn at one unit per CSS pixel
 * or smaller, never larger.
 */

export const NODE_KINDS = ["person", "app", "service", "data"] as const;
export type SystemsMapNodeKind = (typeof NODE_KINDS)[number];

export type SystemsMapNode = {
  /** Unique within the map; edges refer to it. */
  id: string;
  /**
   * Short name shown in the box. It wraps at word breaks and must fit three lines of 18
   * characters; a longer label, or a single word over 18 characters, fails validation.
   */
  label: string;
  kind: SystemsMapNodeKind;
  /** Column: 0, 1 or 2, left to right. Halves (0.5, 1.5) are allowed. */
  x: number;
  /** Row: 0 and up, top to bottom. Halves are allowed. */
  y: number;
};

export type SystemsMapEdge = {
  /** `id` of the node the arrow starts at. */
  from: string;
  /** `id` of the node the arrow points to. */
  to: string;
  /**
   * What flows along the arrow, in a few words. It must fit two lines of 16 characters.
   * The label is drawn beside the arrow, never on it.
   */
  label?: string;
};

/** Three columns is the limit (D-044). */
export const MAX_COLUMN = 2;

export const NODE_WIDTH = 160;
/** Clear space between the boxes of two neighbouring columns. */
export const COLUMN_GAP = 200;
const ROW_GAP = 80;
const PADDING = 16;
/** Offset of the hard shadow, cast down and to the right (135°). Matches `shadow-hard`. */
export const SHADOW_OFFSET = 8;

/** Font sizes in user units. Mono text (kind names, edge labels) is never under 12. */
export const KIND_FONT_SIZE = 12;
export const NODE_LABEL_FONT_SIZE = 14;
export const EDGE_LABEL_FONT_SIZE = 12;

/** Baseline of the kind name, from the top of the box. */
export const KIND_BASELINE = 24;
const NODE_PADDING_TOP = 32;
const NODE_PADDING_BOTTOM = 14;
export const LABEL_LINE_HEIGHT = 17;
export const EDGE_LABEL_LINE_HEIGHT = 15;
/** Advance of one character of the mono face at `EDGE_LABEL_FONT_SIZE` (0.6em). */
const EDGE_LABEL_CHAR_WIDTH = 7.2;
export const NODE_LABEL_CHARS = 18;
export const NODE_LABEL_LINES = 3;
export const EDGE_LABEL_CHARS = 16;
export const EDGE_LABEL_LINES = 2;
/** Clear space between an arrow and its label, measured at right angles to the arrow. */
export const EDGE_LABEL_OFFSET = 10;
/** Space left between an arrow and the boxes at either end. */
const EDGE_GAP_START = 10;
const EDGE_GAP_END = 12;
/** Distance between the two arrows of a two-way pair. */
const PAIR_SHIFT = 12;
export const ARROW_LENGTH = 12;
export const ARROW_WIDTH = 11;
/** Clear space an arrow keeps from a box it only passes, and a label from any box. */
const PASS_MARGIN = 6;
const LABEL_MARGIN = 3;

type Point = { x: number; y: number };
type Rect = { left: number; top: number; right: number; bottom: number };

export type PlacedNode = SystemsMapNode & {
  /** Top-left corner of the box. */
  left: number;
  top: number;
  centre: Point;
  lines: string[];
  /** Baseline of the first label line. */
  firstBaseline: number;
};

export type PlacedEdge = SystemsMapEdge & {
  fromNode: PlacedNode;
  toNode: PlacedNode;
  start: Point;
  /** The tip of the arrowhead. */
  end: Point;
  /** Where the line stops: the base of the arrowhead. */
  lineEnd: Point;
  /** Direction of travel in degrees, for the arrowhead. */
  angle: number;
  labelLines: string[];
  labelCentre: Point;
  labelWidth: number;
  labelHeight: number;
  /** `id` of a box the arrow runs through on its way, if any. Fails validation. */
  crosses: string | null;
  /** True when no place beside the arrow is free for its label. Fails validation. */
  labelBlocked: boolean;
};

export type SystemsMapLayout = {
  /** The drawing's `viewBox`: `x y width height`. Labels may reach past the boxes. */
  x: number;
  y: number;
  width: number;
  height: number;
  nodeHeight: number;
  nodes: PlacedNode[];
  edges: PlacedEdge[];
};

/**
 * Greedy word wrap. A word longer than a line stays whole on its own line, and nothing is
 * dropped or squeezed: `validateSystemsMap` rejects a label with too many or too long lines.
 */
export function wrapLabel(text: string, maxChars: number): string[] {
  const lines: string[] = [];
  for (const word of text.trim().split(/\s+/)) {
    const last = lines.at(-1);
    if (last !== undefined && `${last} ${word}`.length <= maxChars) {
      lines[lines.length - 1] = `${last} ${word}`;
    } else {
      lines.push(word);
    }
  }
  return lines;
}

/** Why a label does not fit `maxLines` lines of `maxChars` characters, or `null` if it does. */
function labelProblem(text: string, maxChars: number, maxLines: number): string | null {
  const lines = wrapLabel(text, maxChars);
  const longWord = lines.find((line) => line.length > maxChars);
  if (longWord !== undefined) {
    return `the label "${text}" has a word over ${maxChars} characters ("${longWord}"), which would run out of its space`;
  }
  if (lines.length > maxLines) {
    return `the label "${text}" needs ${lines.length} lines of ${maxChars} characters; ${maxLines} is the limit, so shorten it`;
  }
  return null;
}

/**
 * Checks the props and throws one `Error` listing every problem. The page is prerendered
 * at build time, so a bad map fails the build instead of drawing a broken diagram.
 *
 * Besides the shape of the props it rejects what would draw badly: a label that does not
 * fit its box, two boxes on top of each other, two arrows with the same ends, an arrow
 * that runs through a third box, and an arrow whose label has no free place beside it.
 */
export function validateSystemsMap(nodes: unknown, edges: unknown): void {
  const problems: string[] = [];
  const ids = new Set<string>();

  if (!Array.isArray(nodes) || nodes.length === 0) {
    problems.push("`nodes` must be a list with at least one node");
  } else {
    nodes.forEach((node: Partial<SystemsMapNode> | null, index) => {
      const name =
        typeof node?.id === "string" && node.id !== "" ? `node "${node.id}"` : `node ${index + 1}`;
      if (typeof node?.id !== "string" || node.id === "") {
        problems.push(`${name} needs an id`);
      } else if (ids.has(node.id)) {
        problems.push(`${name} is defined twice; ids must be unique`);
      } else {
        ids.add(node.id);
      }
      if (typeof node?.label !== "string" || node.label.trim() === "") {
        problems.push(`${name} needs a label`);
      } else {
        const problem = labelProblem(node.label, NODE_LABEL_CHARS, NODE_LABEL_LINES);
        if (problem !== null) problems.push(`${name}: ${problem}`);
      }
      if (!NODE_KINDS.includes(node?.kind as SystemsMapNodeKind)) {
        problems.push(`${name} has kind "${String(node?.kind)}"; use ${NODE_KINDS.join(", ")}`);
      }
      if (typeof node?.x !== "number" || !(node.x >= 0 && node.x <= MAX_COLUMN)) {
        problems.push(`${name} needs x between 0 and ${MAX_COLUMN} (three columns)`);
      }
      if (typeof node?.y !== "number" || !Number.isFinite(node.y) || node.y < 0) {
        problems.push(`${name} needs y of 0 or more`);
      }
    });
  }

  if (!Array.isArray(edges)) {
    problems.push("`edges` must be a list (it may be empty)");
  } else {
    const seen = new Set<string>();
    edges.forEach((edge: Partial<SystemsMapEdge> | null, index) => {
      const name = `edge ${index + 1} (${String(edge?.from)} → ${String(edge?.to)})`;
      for (const end of ["from", "to"] as const) {
        const id = edge?.[end];
        if (typeof id !== "string" || !ids.has(id)) {
          problems.push(`${name}: \`${end}\` points at "${String(id)}", which is not a node id`);
        }
      }
      if (edge?.from === edge?.to) problems.push(`${name} connects a node to itself`);
      const ends = JSON.stringify([edge?.from, edge?.to]);
      if (seen.has(ends)) {
        problems.push(`${name} is listed twice; keep one arrow per direction between two nodes`);
      }
      seen.add(ends);
      if (edge?.label !== undefined && typeof edge.label !== "string") {
        problems.push(`${name}: \`label\` must be text`);
      } else if (edge?.label !== undefined && edge.label.trim() !== "") {
        const problem = labelProblem(edge.label, EDGE_LABEL_CHARS, EDGE_LABEL_LINES);
        if (problem !== null) problems.push(`${name}: ${problem}`);
      }
    });
  }

  // The props are sound, so the map can be laid out and checked for what would draw badly.
  if (problems.length === 0) {
    const layout = layoutSystemsMap(nodes as SystemsMapNode[], edges as SystemsMapEdge[]);
    layout.nodes.forEach((node, index) => {
      const under = layout.nodes
        .slice(0, index)
        .find((other) =>
          rectsOverlap(nodeRect(node, layout.nodeHeight, 0), nodeRect(other, layout.nodeHeight, 0)),
        );
      if (under !== undefined) {
        problems.push(`node "${node.id}" overlaps node "${under.id}"; move one of them`);
      }
    });
    layout.edges.forEach((edge, index) => {
      const name = `edge ${index + 1} (${edge.from} → ${edge.to})`;
      if (edge.crosses !== null) {
        problems.push(
          `${name} runs through node "${edge.crosses}"; arrows are straight, so move a node until the way is clear`,
        );
      } else if (edge.labelBlocked) {
        problems.push(
          `${name}: there is no free place beside the arrow for its label "${edge.label}"; move the nodes apart or shorten the label`,
        );
      }
    });
  }

  if (problems.length > 0) {
    throw new Error(`Invalid <SystemsMap>:\n${problems.map((line) => `  - ${line}`).join("\n")}`);
  }
}

/** Where the line from the centre of a box towards `target` leaves the box. */
function boxExit(centre: Point, target: Point, halfWidth: number, halfHeight: number): number {
  const dx = Math.abs(target.x - centre.x);
  const dy = Math.abs(target.y - centre.y);
  return Math.min(dx === 0 ? Infinity : halfWidth / dx, dy === 0 ? Infinity : halfHeight / dy);
}

function nodeRect(node: PlacedNode, nodeHeight: number, margin: number): Rect {
  return {
    left: node.left - margin,
    top: node.top - margin,
    right: node.left + NODE_WIDTH + margin,
    bottom: node.top + nodeHeight + margin,
  };
}

function rectsOverlap(a: Rect, b: Rect): boolean {
  return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
}

/** Whether the straight line from `a` to `b` touches `rect` (Liang–Barsky clipping). */
function segmentHitsRect(a: Point, b: Point, rect: Rect): boolean {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  let enter = 0;
  let leave = 1;
  const clips: [number, number][] = [
    [-dx, a.x - rect.left],
    [dx, rect.right - a.x],
    [-dy, a.y - rect.top],
    [dy, rect.bottom - a.y],
  ];
  for (const [p, q] of clips) {
    if (p === 0) {
      if (q < 0) return false;
    } else if (p < 0) {
      enter = Math.max(enter, q / p);
    } else {
      leave = Math.min(leave, q / p);
    }
  }
  return enter <= leave;
}

/** Places every node and edge. `validateSystemsMap` calls it; call that first. */
export function layoutSystemsMap(
  nodes: readonly SystemsMapNode[],
  edges: readonly SystemsMapEdge[],
): SystemsMapLayout {
  const wrapped = nodes.map((node) => wrapLabel(node.label, NODE_LABEL_CHARS));
  const maxLines = Math.max(...wrapped.map((lines) => lines.length));
  const nodeHeight = NODE_PADDING_TOP + maxLines * LABEL_LINE_HEIGHT + NODE_PADDING_BOTTOM;

  const minX = Math.min(...nodes.map((node) => node.x));
  const minY = Math.min(...nodes.map((node) => node.y));
  const columnStep = NODE_WIDTH + COLUMN_GAP;
  const rowStep = nodeHeight + ROW_GAP;

  const placed = nodes.map((node, index): PlacedNode => {
    const left = (node.x - minX) * columnStep;
    const top = (node.y - minY) * rowStep;
    const lines = wrapped[index] ?? [node.label];
    return {
      ...node,
      left,
      top,
      centre: { x: left + NODE_WIDTH / 2, y: top + nodeHeight / 2 },
      lines,
      // The label block is centred in the space under the kind name.
      firstBaseline:
        top +
        NODE_PADDING_TOP +
        ((maxLines - lines.length) * LABEL_LINE_HEIGHT) / 2 +
        LABEL_LINE_HEIGHT * 0.8,
    };
  });
  const byId = new Map(placed.map((node) => [node.id, node]));

  // First every arrow, so that a label can keep clear of all of them.
  const arrows = edges.flatMap((edge) => {
    const fromNode = byId.get(edge.from);
    const toNode = byId.get(edge.to);
    if (fromNode === undefined || toNode === undefined) return [];

    // Two arrows between the same pair, one each way, are drawn side by side.
    const hasReverse = edges.some((other) => other.from === edge.to && other.to === edge.from);
    const dx = toNode.centre.x - fromNode.centre.x;
    const dy = toNode.centre.y - fromNode.centre.y;
    const length = Math.hypot(dx, dy) || 1;
    const direction = { x: dx / length, y: dy / length };
    /** At right angles to the arrow, to its right when looking along it. */
    const normal = { x: -direction.y, y: direction.x };
    const shift = hasReverse ? PAIR_SHIFT : 0;
    const a = { x: fromNode.centre.x + normal.x * shift, y: fromNode.centre.y + normal.y * shift };
    const b = { x: toNode.centre.x + normal.x * shift, y: toNode.centre.y + normal.y * shift };

    const exit = boxExit(a, b, NODE_WIDTH / 2, nodeHeight / 2) + EDGE_GAP_START / length;
    const enter = boxExit(b, a, NODE_WIDTH / 2, nodeHeight / 2) + EDGE_GAP_END / length;
    const start = { x: a.x + (b.x - a.x) * exit, y: a.y + (b.y - a.y) * exit };
    const end = { x: b.x - (b.x - a.x) * enter, y: b.y - (b.y - a.y) * enter };
    const lineEnd = {
      x: end.x - direction.x * (ARROW_LENGTH - 1),
      y: end.y - direction.y * (ARROW_LENGTH - 1),
    };

    const crossed = placed.find(
      (node) =>
        node !== fromNode &&
        node !== toNode &&
        segmentHitsRect(start, end, nodeRect(node, nodeHeight, PASS_MARGIN)),
    );

    return [
      { edge, fromNode, toNode, hasReverse, direction, normal, start, end, lineEnd, crossed },
    ];
  });

  const labelRects: Rect[] = [];
  const placedEdges = arrows.map((arrow, index): PlacedEdge => {
    const { edge, normal, start, end } = arrow;
    const labelLines =
      edge.label === undefined || edge.label.trim() === ""
        ? []
        : wrapLabel(edge.label, EDGE_LABEL_CHARS);
    const longest = Math.max(0, ...labelLines.map((line) => line.length));
    const labelWidth = longest * EDGE_LABEL_CHAR_WIDTH;
    const labelHeight = labelLines.length * EDGE_LABEL_LINE_HEIGHT;

    // The label sits beside the arrow, never on it: its nearest corner is EDGE_LABEL_OFFSET
    // from the line. It tries the middle of the arrow first, then towards either end, on
    // the upper (or right-hand) side first, and takes the first place where it touches no
    // box, no arrow and no other label. The two labels of a two-way pair stay on the outer
    // sides, because the space between the pair is too narrow for text.
    const upper = normal.y < -0.01 || (Math.abs(normal.y) <= 0.01 && normal.x > 0) ? 1 : -1;
    const sides = arrow.hasReverse ? [1] : [upper, -upper];
    const reach =
      EDGE_LABEL_OFFSET + (Math.abs(normal.x) * labelWidth + Math.abs(normal.y) * labelHeight) / 2;
    let best: { centre: Point; rect: Rect; hits: number } | null = null;
    if (labelLines.length > 0) {
      for (const along of [0.5, 0.35, 0.65, 0.2, 0.8]) {
        for (const side of sides) {
          const centre = {
            x: start.x + (end.x - start.x) * along + normal.x * side * reach,
            y: start.y + (end.y - start.y) * along + normal.y * side * reach,
          };
          const rect = {
            left: centre.x - labelWidth / 2 - LABEL_MARGIN,
            top: centre.y - labelHeight / 2 - LABEL_MARGIN,
            right: centre.x + labelWidth / 2 + LABEL_MARGIN,
            bottom: centre.y + labelHeight / 2 + LABEL_MARGIN,
          };
          const hits =
            placed.filter((node) => rectsOverlap(rect, nodeRect(node, nodeHeight, 0))).length +
            labelRects.filter((other) => rectsOverlap(rect, other)).length +
            arrows.filter(
              (other, otherIndex) =>
                otherIndex !== index && segmentHitsRect(other.start, other.end, rect),
            ).length;
          if (best === null || hits < best.hits) best = { centre, rect, hits };
        }
      }
    }
    if (best !== null) labelRects.push(best.rect);

    return {
      ...edge,
      fromNode: arrow.fromNode,
      toNode: arrow.toNode,
      start,
      end,
      lineEnd: arrow.lineEnd,
      angle: (Math.atan2(arrow.direction.y, arrow.direction.x) * 180) / Math.PI,
      labelLines,
      labelCentre: best?.centre ?? { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 },
      labelWidth,
      labelHeight,
      crosses: arrow.crossed?.id ?? null,
      labelBlocked: best !== null && best.hits > 0,
    };
  });

  // The drawing is as large as its boxes, their shadows and any label that reaches past them.
  const left = Math.min(0, ...labelRects.map((rect) => rect.left));
  const top = Math.min(0, ...labelRects.map((rect) => rect.top));
  const right = Math.max(
    ...placed.map((node) => node.left + NODE_WIDTH + SHADOW_OFFSET),
    ...labelRects.map((rect) => rect.right),
  );
  const bottom = Math.max(
    ...placed.map((node) => node.top + nodeHeight + SHADOW_OFFSET),
    ...labelRects.map((rect) => rect.bottom),
  );

  return {
    x: left - PADDING,
    y: top - PADDING,
    width: right - left + PADDING * 2,
    height: bottom - top + PADDING * 2,
    nodeHeight,
    nodes: placed,
    edges: placedEdges,
  };
}

/** The outline of a node as an SVG path, by kind, so kinds differ by shape and not by colour. */
export function nodeShapePath(kind: SystemsMapNodeKind, width: number, height: number): string {
  const w = width;
  const h = height;
  switch (kind) {
    case "person": {
      // A pill.
      const r = h / 2;
      return `M${r},0 H${w - r} A${r},${r} 0 0 1 ${w - r},${h} H${r} A${r},${r} 0 0 1 ${r},0 Z`;
    }
    case "service": {
      // A box with cut corners.
      const c = 14;
      return `M${c},0 H${w - c} L${w},${c} V${h - c} L${w - c},${h} H${c} L0,${h - c} V${c} Z`;
    }
    case "data": {
      // A slanted box.
      const slant = 14;
      return `M${slant},0 H${w} L${w - slant},${h} H0 Z`;
    }
    case "app": {
      // A rounded box.
      const r = 10;
      return `M${r},0 H${w - r} Q${w},0 ${w},${r} V${h - r} Q${w},${h} ${w - r},${h} H${r} Q0,${h} 0,${h - r} V${r} Q0,0 ${r},0 Z`;
    }
  }
}
