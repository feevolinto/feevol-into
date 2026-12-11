import { site } from "@/content/site";
import { copy as confirmedCopy, isTodo, todoKind } from "@/lib/content/todo";

import {
  ARROW_LENGTH,
  ARROW_WIDTH,
  EDGE_LABEL_FONT_SIZE,
  EDGE_LABEL_LINE_HEIGHT,
  KIND_BASELINE,
  KIND_FONT_SIZE,
  LABEL_LINE_HEIGHT,
  NODE_LABEL_FONT_SIZE,
  NODE_WIDTH,
  SHADOW_OFFSET,
  layoutSystemsMap,
  nodeShapePath,
  validateSystemsMap,
  type SystemsMapEdge,
  type SystemsMapNode,
} from "./systems-map-layout";

export type { SystemsMapEdge, SystemsMapNode, SystemsMapNodeKind } from "./systems-map-layout";

export type SystemsMapProps = {
  nodes: SystemsMapNode[];
  edges: SystemsMapEdge[];
  /** Optional caption shown under the map. */
  caption?: string;
  /**
   * Set while the map itself is unconfirmed: `todo="TODO(feevol): what to confirm"`.
   * The whole map is then left out of production builds. Where unconfirmed copy shows,
   * the map renders with the note under it.
   */
  todo?: string;
};

/**
 * A case study's systems diagram, for use in MDX:
 *
 *   <SystemsMap
 *     nodes={[
 *       { id: "buyer", label: "Buyer", kind: "person", x: 0, y: 0 },
 *       { id: "app", label: "Mobile app", kind: "app", x: 1, y: 0 },
 *       { id: "db", label: "Listings", kind: "data", x: 2, y: 0 },
 *     ]}
 *     edges={[
 *       { from: "buyer", to: "app", label: "searches" },
 *       { from: "app", to: "db", label: "reads" },
 *     ]}
 *   />
 *
 * Layout. `x` is the column (0, 1 or 2) and `y` the row (0 and up); halves are allowed.
 * Three columns is the limit (D-044). Boxes are 160 wide with 200 between columns, so a
 * three-column map is 920 units wide. Arrows are straight lines between boxes, and each
 * label sits beside its arrow, 10 units off the line.
 *
 * Labels. A node label must fit three lines of 18 characters and an edge label two lines
 * of 16; keep both to a few words.
 *
 * Kinds differ by shape as well as by the kind name on each box: a person is a pill, an
 * app a rounded box, a service a box with cut corners, data a slanted box.
 *
 * Small screens. The map has two views of the same content and shows one at a time, by
 * the width of its own container (a container query, so it also holds at 200% zoom):
 * - 57.5rem (920px) and wider: the diagram (D-056). It is drawn at one unit per pixel
 *   from a container of about 970px and scales down in a narrower one. Mono text is 12
 *   units and node labels 14, so at the narrowest container (920px, scale 0.95) a
 *   three-column map shows them at about 11.4px and 13.3px.
 * - narrower: the text version, a list of the parts and a list of the connections.
 * The text version is always in the page for screen readers; the diagram is hidden from
 * them. Nothing is lost at 320px and nothing scrolls sideways.
 *
 * Unconfirmed maps. A map drafted before Feevol has confirmed the architecture takes a
 * `todo` prop holding a `TODO(feevol)` note. It then follows the rule for unconfirmed copy:
 * hidden in production, shown with its note in previews.
 *
 * A bad map throws, which fails the build: an edge to a missing node, a repeated id, an
 * unknown kind, a column past 2, a label that does not fit, two boxes in one place, the
 * same arrow twice, an arrow that runs through a third box, or a label with no free place
 * beside its arrow.
 *
 * Server Component: no client JavaScript. Colours are design tokens only, so both themes
 * work without any theme-specific code.
 */
export function SystemsMap({ nodes, edges, caption, todo }: SystemsMapProps) {
  validateSystemsMap(nodes, edges);
  const note = confirmedCopy(todo);
  if (isTodo(todo) && note === null) return null;

  const layout = layoutSystemsMap(nodes, edges);
  const copy = site.caseStudy.systemsMap;
  const labelOf = new Map(nodes.map((node) => [node.id, node.label]));

  return (
    <figure className="@container my-8" data-systems-map="" data-todo={todoKind(todo)}>
      <div className="rounded-card bg-surface-muted p-4 @[57.5rem]:p-6">
        {/* The diagram: wide containers only, hidden from assistive technology. */}
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox={`${layout.x} ${layout.y} ${layout.width} ${layout.height}`}
          width={layout.width}
          height={layout.height}
          className="mx-auto hidden h-auto max-w-full @[57.5rem]:block"
        >
          {layout.edges.map((edge, index) => (
            <g key={index}>
              <line
                x1={edge.start.x}
                y1={edge.start.y}
                x2={edge.lineEnd.x}
                y2={edge.lineEnd.y}
                className="stroke-ink-muted"
                strokeWidth={2}
                strokeLinecap="round"
              />
              <path
                d={`M0,0 L${-ARROW_LENGTH},${-ARROW_WIDTH / 2} L${-ARROW_LENGTH},${ARROW_WIDTH / 2} Z`}
                transform={`translate(${edge.end.x} ${edge.end.y}) rotate(${edge.angle})`}
                className="fill-ink-muted"
              />
              {/* The one warm accent: a dot where each arrow starts. Decorative. */}
              <circle cx={edge.start.x} cy={edge.start.y} r={4} className="fill-accent" />
            </g>
          ))}

          {layout.nodes.map((node) => {
            const shape = nodeShapePath(node.kind, NODE_WIDTH, layout.nodeHeight);
            const onBrand = node.kind === "person";
            return (
              <g key={node.id}>
                <path
                  d={shape}
                  transform={`translate(${node.left + SHADOW_OFFSET} ${node.top + SHADOW_OFFSET})`}
                  className="fill-shadow"
                />
                <path
                  d={shape}
                  transform={`translate(${node.left} ${node.top})`}
                  className={onBrand ? "fill-brand" : "fill-surface"}
                />
                <text
                  x={node.centre.x}
                  y={node.top + KIND_BASELINE}
                  textAnchor="middle"
                  fontSize={KIND_FONT_SIZE}
                  letterSpacing="0.08em"
                  className={`font-mono font-medium uppercase ${onBrand ? "fill-on-brand" : "fill-ink-muted"}`}
                >
                  {copy.kinds[node.kind]}
                </text>
                <text
                  x={node.centre.x}
                  textAnchor="middle"
                  fontSize={NODE_LABEL_FONT_SIZE}
                  className={`font-sans font-medium ${onBrand ? "fill-on-brand" : "fill-ink"}`}
                >
                  {node.lines.map((line, index) => (
                    <tspan
                      key={index}
                      x={node.centre.x}
                      y={node.firstBaseline + index * LABEL_LINE_HEIGHT}
                    >
                      {line}
                    </tspan>
                  ))}
                </text>
              </g>
            );
          })}

          {/* Edge labels: plain text beside each arrow, placed clear of boxes and arrows. */}
          {layout.edges.map((edge, index) =>
            edge.labelLines.length === 0 ? null : (
              <text
                key={index}
                textAnchor="middle"
                fontSize={EDGE_LABEL_FONT_SIZE}
                className="fill-ink font-mono"
                data-edge-label=""
              >
                {edge.labelLines.map((line, lineIndex) => (
                  <tspan
                    key={lineIndex}
                    x={edge.labelCentre.x}
                    y={
                      edge.labelCentre.y -
                      edge.labelHeight / 2 +
                      (lineIndex + 0.76) * EDGE_LABEL_LINE_HEIGHT
                    }
                  >
                    {line}
                  </tspan>
                ))}
              </text>
            ),
          )}
        </svg>

        {/* The text version: shown in narrow containers, always read by screen readers. */}
        <div className="@[57.5rem]:visually-hidden" data-systems-map-text="">
          <p className="label-mono text-ink-muted">{copy.partsLabel}</p>
          <ul className="mt-2 grid list-none gap-2 p-0 @md:grid-cols-2">
            {nodes.map((node) => (
              <li key={node.id} className="m-0 rounded-control bg-surface px-3 py-2">
                <span className="block label-mono text-ink-muted">{copy.kinds[node.kind]}</span>
                <span className="block font-medium">{node.label}</span>
              </li>
            ))}
          </ul>
          {edges.length > 0 ? (
            <>
              <p className="mt-6 label-mono text-ink-muted">{copy.connectionsLabel}</p>
              <ul className="mt-2 grid list-none gap-2 p-0">
                {edges.map((edge, index) => (
                  <li
                    key={index}
                    className="m-0 border-b border-border pb-2 last:border-b-0 last:pb-0"
                  >
                    <span className="font-medium">{labelOf.get(edge.from)}</span>
                    <span aria-hidden="true" className="text-ink-muted">
                      {" → "}
                    </span>
                    <span className="visually-hidden"> {copy.to} </span>
                    <span className="font-medium">{labelOf.get(edge.to)}</span>
                    {edge.label === undefined || edge.label.trim() === "" ? null : (
                      <span className="text-ink-muted">: {edge.label}</span>
                    )}
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      </div>
      {note === null ? null : <p className="mt-3 text-sm text-ink-muted">{note}</p>}
      {caption === undefined ? null : (
        <figcaption className="mt-3 text-sm text-ink-muted">{caption}</figcaption>
      )}
    </figure>
  );
}
