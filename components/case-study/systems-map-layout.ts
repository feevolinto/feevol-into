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
  /** Short name shown in the box. Wraps to at most three lines of about 18 characters. */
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
  /** What flows along the arrow, in a few words. Wraps to two lines of about 16 characters. */
  label?: string;
};

/** The widest layout that stays legible at the narrowest width the diagram is shown at. */
export const MAX_COLUMN = 2;

export const NODE_WIDTH = 160;
const COLUMN_GAP = 120;
const ROW_GAP = 76;
const PADDING = 16;
/** Offset of the hard shadow, cast down and to the right (135°). */
export const SHADOW_OFFSET = 6;
const NODE_PADDING_TOP = 26;
const NODE_PADDING_BOTTOM = 14;
export const LABEL_LINE_HEIGHT = 17;
export const EDGE_LABEL_LINE_HEIGHT = 14;
const EDGE_LABEL_CHAR_WIDTH = 6.7;
const NODE_LABEL_CHARS = 18;
const EDGE_LABEL_CHARS = 16;
/** Space left between an arrow and the boxes at either end. */
const EDGE_GAP_START = 10;
const EDGE_GAP_END = 12;

type Point = { x: number; y: number };

export type PlacedNode = SystemsMapNode & {
  /** Top-left corner of the box. */
  left: number;
  top: number;
  centre: Point;
  lines: string[];
};

export type PlacedEdge = SystemsMapEdge & {
  fromNode: PlacedNode;
  toNode: PlacedNode;
  start: Point;
  end: Point;
  /** Direction of travel in degrees, for the arrowhead. */
  angle: number;
  labelLines: string[];
  labelCentre: Point;
  labelWidth: number;
  labelHeight: number;
};

export type SystemsMapLayout = {
  width: number;
  height: number;
  nodeHeight: number;
  nodes: PlacedNode[];
  edges: PlacedEdge[];
};

/** Greedy word wrap. A word longer than a line stays whole on its own line. */
export function wrapLabel(text: string, maxChars: number, maxLines: number): string[] {
  const lines: string[] = [];
  for (const word of text.trim().split(/\s+/)) {
    const last = lines.at(-1);
    if (last !== undefined && `${last} ${word}`.length <= maxChars) {
      lines[lines.length - 1] = `${last} ${word}`;
    } else {
      lines.push(word);
    }
  }
  if (lines.length <= maxLines) return lines;
  // Too long: keep the first lines and put everything that is left on the last one.
  return [...lines.slice(0, maxLines - 1), lines.slice(maxLines - 1).join(" ")];
}

/**
 * Checks the props and throws one `Error` listing every problem. The page is prerendered
 * at build time, so a bad map fails the build instead of drawing a broken diagram.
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
      }
      if (!NODE_KINDS.includes(node?.kind as SystemsMapNodeKind)) {
        problems.push(`${name} has kind "${String(node?.kind)}"; use ${NODE_KINDS.join(", ")}`);
      }
      if (typeof node?.x !== "number" || node.x < 0 || node.x > MAX_COLUMN) {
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
    edges.forEach((edge: Partial<SystemsMapEdge> | null, index) => {
      const name = `edge ${index + 1} (${String(edge?.from)} → ${String(edge?.to)})`;
      for (const end of ["from", "to"] as const) {
        const id = edge?.[end];
        if (typeof id !== "string" || !ids.has(id)) {
          problems.push(`${name}: \`${end}\` points at "${String(id)}", which is not a node id`);
        }
      }
      if (edge?.from === edge?.to) problems.push(`${name} connects a node to itself`);
      if (edge?.label !== undefined && typeof edge.label !== "string") {
        problems.push(`${name}: \`label\` must be text`);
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

/** Places every node and edge. Call `validateSystemsMap` first. */
export function layoutSystemsMap(
  nodes: readonly SystemsMapNode[],
  edges: readonly SystemsMapEdge[],
): SystemsMapLayout {
  const wrapped = nodes.map((node) => wrapLabel(node.label, NODE_LABEL_CHARS, 3));
  const maxLines = Math.max(...wrapped.map((lines) => lines.length));
  const nodeHeight = NODE_PADDING_TOP + maxLines * LABEL_LINE_HEIGHT + NODE_PADDING_BOTTOM;

  const minX = Math.min(...nodes.map((node) => node.x));
  const maxX = Math.max(...nodes.map((node) => node.x));
  const minY = Math.min(...nodes.map((node) => node.y));
  const maxY = Math.max(...nodes.map((node) => node.y));
  const columnStep = NODE_WIDTH + COLUMN_GAP;
  const rowStep = nodeHeight + ROW_GAP;

  const placed = nodes.map((node, index): PlacedNode => {
    const left = PADDING + (node.x - minX) * columnStep;
    const top = PADDING + (node.y - minY) * rowStep;
    return {
      ...node,
      left,
      top,
      centre: { x: left + NODE_WIDTH / 2, y: top + nodeHeight / 2 },
      lines: wrapped[index] ?? [node.label],
    };
  });
  const byId = new Map(placed.map((node) => [node.id, node]));

  const placedEdges = edges.flatMap((edge): PlacedEdge[] => {
    const fromNode = byId.get(edge.from);
    const toNode = byId.get(edge.to);
    if (fromNode === undefined || toNode === undefined) return [];

    // Two arrows between the same pair, one each way, are drawn side by side.
    const hasReverse = edges.some((other) => other.from === edge.to && other.to === edge.from);
    const dx = toNode.centre.x - fromNode.centre.x;
    const dy = toNode.centre.y - fromNode.centre.y;
    const length = Math.hypot(dx, dy) || 1;
    const shift = hasReverse ? 12 : 0;
    const offset = { x: (-dy / length) * shift, y: (dx / length) * shift };
    const a = { x: fromNode.centre.x + offset.x, y: fromNode.centre.y + offset.y };
    const b = { x: toNode.centre.x + offset.x, y: toNode.centre.y + offset.y };

    const exit = boxExit(a, b, NODE_WIDTH / 2, nodeHeight / 2) + EDGE_GAP_START / length;
    const enter = boxExit(b, a, NODE_WIDTH / 2, nodeHeight / 2) + EDGE_GAP_END / length;
    const start = { x: a.x + (b.x - a.x) * exit, y: a.y + (b.y - a.y) * exit };
    const end = { x: b.x - (b.x - a.x) * enter, y: b.y - (b.y - a.y) * enter };

    const labelLines =
      edge.label === undefined || edge.label.trim() === ""
        ? []
        : wrapLabel(edge.label, EDGE_LABEL_CHARS, 2);
    const longest = Math.max(0, ...labelLines.map((line) => line.length));

    const labelWidth = longest * EDGE_LABEL_CHAR_WIDTH + 12;
    const labelHeight = labelLines.length * EDGE_LABEL_LINE_HEIGHT + 6;

    // The label sits on the middle of the arrow. It moves off the line, to the side, when
    // it would hide a short horizontal arrow or collide with the label of the reverse arrow.
    const middle = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };
    const horizontal = Math.abs(dy) < Math.abs(dx) * 0.3;
    let side: Point | null = null;
    if (hasReverse) side = { x: -dy / length, y: dx / length };
    else if (horizontal) side = { x: 0, y: -1 };
    const push =
      side === null
        ? 0
        : (Math.abs(side.x) * labelWidth) / 2 + (Math.abs(side.y) * labelHeight) / 2 + 4;

    return [
      {
        ...edge,
        fromNode,
        toNode,
        start,
        end,
        angle: (Math.atan2(dy, dx) * 180) / Math.PI,
        labelLines,
        labelCentre: {
          x: middle.x + (side?.x ?? 0) * push,
          y: middle.y + (side?.y ?? 0) * push,
        },
        labelWidth,
        labelHeight,
      },
    ];
  });

  return {
    width: PADDING * 2 + (maxX - minX) * columnStep + NODE_WIDTH + SHADOW_OFFSET,
    height: PADDING * 2 + (maxY - minY) * rowStep + nodeHeight + SHADOW_OFFSET,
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
