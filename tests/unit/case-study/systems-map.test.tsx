import { render, screen, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { caseStudyComponents } from "@/components/case-study/mdx-components";
import { SystemsMap } from "@/components/case-study/SystemsMap";
import {
  COLUMN_GAP,
  EDGE_LABEL_OFFSET,
  NODE_WIDTH,
  SHADOW_OFFSET,
  layoutSystemsMap,
  nodeShapePath,
  validateSystemsMap,
  wrapLabel,
  type SystemsMapEdge,
  type SystemsMapNode,
} from "@/components/case-study/systems-map-layout";
import { site } from "@/content/site";
import { renderMdx } from "@/lib/content";

const nodes: SystemsMapNode[] = [
  { id: "buyer", label: "Buyer", kind: "person", x: 0, y: 0 },
  { id: "app", label: "Mobile app", kind: "app", x: 1, y: 0 },
  { id: "agent", label: "Matching agent", kind: "service", x: 1, y: 1 },
  { id: "db", label: "Listings", kind: "data", x: 2, y: 1 },
];
const edges: SystemsMapEdge[] = [
  { from: "buyer", to: "app", label: "searches" },
  { from: "app", to: "agent", label: "asks" },
  { from: "agent", to: "app", label: "answers" },
  { from: "agent", to: "db" },
];

function problems(badNodes: unknown, badEdges: unknown): string {
  try {
    validateSystemsMap(badNodes, badEdges);
  } catch (error) {
    return (error as Error).message;
  }
  return "";
}

describe("validateSystemsMap", () => {
  it("accepts a valid map", () => {
    expect(problems(nodes, edges)).toBe("");
    expect(problems(nodes, [])).toBe("");
  });

  it("rejects an edge that points at a missing node", () => {
    const message = problems(nodes, [{ from: "buyer", to: "api", label: "calls" }]);
    expect(message).toContain("Invalid <SystemsMap>");
    expect(message).toContain('`to` points at "api", which is not a node id');
  });

  it("rejects a repeated id, an unknown kind and a missing label", () => {
    const message = problems(
      [
        { id: "a", label: "A", kind: "app", x: 0, y: 0 },
        { id: "a", label: "", kind: "database", x: 1, y: 0 },
      ],
      [],
    );
    expect(message).toContain('node "a" is defined twice');
    expect(message).toContain('node "a" needs a label');
    expect(message).toContain('has kind "database"; use person, app, service, data');
  });

  it("rejects a position outside the three columns or above the first row", () => {
    const message = problems(
      [
        { id: "a", label: "A", kind: "app", x: 3, y: 0 },
        { id: "b", label: "B", kind: "app", x: 0, y: -1 },
        { id: "c", label: "C", kind: "app", y: 0 },
      ],
      [],
    );
    expect(message).toContain('node "a" needs x between 0 and 2');
    expect(message).toContain('node "b" needs y of 0 or more');
    expect(message).toContain('node "c" needs x between 0 and 2');
  });

  it("rejects an empty map, a self-loop and edges that are not a list", () => {
    expect(problems([], [])).toContain("at least one node");
    expect(problems(nodes, [{ from: "app", to: "app" }])).toContain("connects a node to itself");
    expect(problems(nodes, undefined)).toContain("`edges` must be a list");
  });

  it("rejects a node label that needs more than three lines", () => {
    const message = problems(
      [
        {
          id: "a",
          label: "Community members and student volunteers across Mindanao campuses",
          kind: "person",
          x: 0,
          y: 0,
        },
      ],
      [],
    );
    expect(message).toContain('node "a"');
    expect(message).toContain("needs 4 lines of 18 characters; 3 is the limit");
  });

  it("rejects a node label with a word over 18 characters", () => {
    const message = problems(
      [{ id: "b", label: "Supercalifragilisticexpialidocious", kind: "service", x: 0, y: 0 }],
      [],
    );
    expect(message).toContain("has a word over 18 characters");
  });

  it("accepts a node label that just fits three lines of 18 characters", () => {
    const label = "AWS Student Builder Group - UPMin";
    expect(problems([{ id: "a", label, kind: "service", x: 0, y: 0 }], [])).toBe("");
    expect(wrapLabel(label, 18)).toHaveLength(3);
  });

  it("rejects an edge label that does not fit two lines of 16 characters", () => {
    expect(
      problems(nodes, [
        { from: "buyer", to: "app", label: "searches for cold storage near the port" },
      ]),
    ).toContain("2 is the limit");
    expect(
      problems(nodes, [{ from: "buyer", to: "app", label: "internationalisation" }]),
    ).toContain("has a word over 16 characters");
  });

  it("rejects two edges with the same ends, but not a two-way pair", () => {
    const message = problems(nodes, [
      { from: "buyer", to: "app", label: "searches" },
      { from: "buyer", to: "app", label: "books" },
    ]);
    expect(message).toContain("edge 2 (buyer → app) is listed twice");
    expect(
      problems(nodes, [
        { from: "app", to: "agent" },
        { from: "agent", to: "app" },
      ]),
    ).toBe("");
  });

  it("rejects an arrow that runs through a third box", () => {
    const message = problems(
      [
        { id: "a", label: "Web app", kind: "app", x: 0, y: 2 },
        { id: "b", label: "API", kind: "service", x: 2, y: 0 },
        { id: "c", label: "DB", kind: "data", x: 1, y: 1 },
      ],
      [{ from: "a", to: "b", label: "through centre" }],
    );
    expect(message).toContain('edge 1 (a → b) runs through node "c"');
  });

  it("rejects two boxes in the same place", () => {
    const message = problems(
      [
        { id: "a", label: "A", kind: "app", x: 0, y: 0 },
        { id: "b", label: "B", kind: "app", x: 0.25, y: 0 },
      ],
      [],
    );
    expect(message).toContain('node "b" overlaps node "a"');
  });

  it("rejects a label with no free place beside its arrow", () => {
    // Boxes half a row apart in one column leave no room between or beside them.
    const message = problems(
      [
        { id: "a", label: "A", kind: "app", x: 0, y: 0 },
        { id: "b", label: "B", kind: "app", x: 0, y: 0.5 },
      ],
      [{ from: "a", to: "b", label: "a long label here" }],
    );
    expect(message).toMatch(/overlaps|no free place/);
  });
});

describe("wrapLabel", () => {
  it("keeps a short label on one line and wraps a long one at word breaks", () => {
    expect(wrapLabel("Buyer", 18)).toEqual(["Buyer"]);
    expect(wrapLabel("Mobile app with a long name", 18)).toEqual([
      "Mobile app with a",
      "long name",
    ]);
  });

  it("never drops a word and never joins lines past the limit", () => {
    const lines = wrapLabel("one two three four five six seven eight nine ten", 8);
    expect(lines.join(" ")).toBe("one two three four five six seven eight nine ten");
    expect(lines.every((line) => line.length <= 8)).toBe(true);
  });
});

describe("layoutSystemsMap", () => {
  const layout = layoutSystemsMap(nodes, edges);

  it("places nodes on the grid, left to right and top to bottom", () => {
    const [buyer, app, agent, db] = layout.nodes;
    expect(app!.left).toBeGreaterThan(buyer!.left + NODE_WIDTH);
    expect(app!.top).toBe(buyer!.top);
    expect(agent!.left).toBe(app!.left);
    expect(agent!.top).toBeGreaterThan(app!.top + layout.nodeHeight);
    expect(db!.left).toBeGreaterThan(agent!.left);
  });

  it("keeps every node, its shadow and every label inside the drawing", () => {
    const right = layout.x + layout.width;
    const bottom = layout.y + layout.height;
    for (const node of layout.nodes) {
      expect(node.left).toBeGreaterThanOrEqual(layout.x);
      expect(node.top).toBeGreaterThanOrEqual(layout.y);
      expect(node.left + NODE_WIDTH + SHADOW_OFFSET).toBeLessThanOrEqual(right);
      expect(node.top + layout.nodeHeight + SHADOW_OFFSET).toBeLessThanOrEqual(bottom);
    }
    for (const edge of layout.edges) {
      expect(edge.labelCentre.x - edge.labelWidth / 2).toBeGreaterThanOrEqual(layout.x);
      expect(edge.labelCentre.x + edge.labelWidth / 2).toBeLessThanOrEqual(right);
      expect(edge.labelCentre.y - edge.labelHeight / 2).toBeGreaterThanOrEqual(layout.y);
      expect(edge.labelCentre.y + edge.labelHeight / 2).toBeLessThanOrEqual(bottom);
    }
  });

  it("leaves at least 200 units between the boxes of neighbouring columns", () => {
    const [buyer, app] = layout.nodes;
    expect(COLUMN_GAP).toBeGreaterThanOrEqual(200);
    expect(app!.left - (buyer!.left + NODE_WIDTH)).toBe(COLUMN_GAP);
  });

  it("casts the same 8-unit hard shadow as the rest of the site", () => {
    expect(SHADOW_OFFSET).toBe(8);
  });

  it("puts every label beside its arrow, clear of the line, the boxes and other labels", () => {
    const rects = layout.edges
      .filter((edge) => edge.labelLines.length > 0)
      .map((edge) => ({
        edge,
        left: edge.labelCentre.x - edge.labelWidth / 2,
        right: edge.labelCentre.x + edge.labelWidth / 2,
        top: edge.labelCentre.y - edge.labelHeight / 2,
        bottom: edge.labelCentre.y + edge.labelHeight / 2,
      }));
    for (const rect of rects) {
      // Distance from the arrow's line to the nearest corner of the label.
      const { start, end } = rect.edge;
      const length = Math.hypot(end.x - start.x, end.y - start.y);
      const distances = [
        [rect.left, rect.top],
        [rect.right, rect.top],
        [rect.left, rect.bottom],
        [rect.right, rect.bottom],
      ].map(
        ([x, y]) =>
          Math.abs((end.x - start.x) * (y! - start.y) - (end.y - start.y) * (x! - start.x)) /
          length,
      );
      expect(Math.min(...distances)).toBeCloseTo(EDGE_LABEL_OFFSET, 5);
      expect(rect.edge.labelBlocked).toBe(false);
      for (const node of layout.nodes) {
        const apart =
          rect.right <= node.left ||
          rect.left >= node.left + NODE_WIDTH ||
          rect.bottom <= node.top ||
          rect.top >= node.top + layout.nodeHeight;
        expect(apart).toBe(true);
      }
      for (const other of rects) {
        if (other === rect) continue;
        const apart =
          rect.right <= other.left ||
          rect.left >= other.right ||
          rect.bottom <= other.top ||
          rect.top >= other.bottom;
        expect(apart).toBe(true);
      }
    }
  });

  it("starts and ends each arrow outside the boxes it joins", () => {
    const edge = layout.edges[0]!;
    expect(edge.start.x).toBeGreaterThan(edge.fromNode.left + NODE_WIDTH);
    expect(edge.end.x).toBeLessThan(edge.toNode.left);
    expect(edge.angle).toBe(0);
  });

  it("draws the two arrows of a pair side by side with labels on opposite sides", () => {
    const [, down, up] = layout.edges;
    expect(down!.start.x).not.toBe(up!.start.x);
    expect(Math.sign(down!.labelCentre.x - down!.start.x)).toBe(
      -Math.sign(up!.labelCentre.x - up!.start.x),
    );
  });

  it("lifts the label of a horizontal arrow 10 units above the line", () => {
    const edge = layout.edges[0]!;
    expect(edge.labelCentre.y + edge.labelHeight / 2).toBe(edge.start.y - EDGE_LABEL_OFFSET);
  });

  it("stops the line at the base of the arrowhead", () => {
    const edge = layout.edges[0]!;
    expect(edge.lineEnd.x).toBeLessThan(edge.end.x);
    expect(edge.end.x - edge.lineEnd.x).toBeGreaterThanOrEqual(10);
  });

  it("grows every box to fit the longest label", () => {
    const tall = layoutSystemsMap(
      [{ id: "a", label: "A label that needs three whole lines to fit", kind: "app", x: 0, y: 0 }],
      [],
    );
    expect(tall.nodeHeight).toBeGreaterThan(layout.nodeHeight);
  });

  it("gives each kind its own shape", () => {
    const shapes = (["person", "app", "service", "data"] as const).map((kind) =>
      nodeShapePath(kind, 160, 60),
    );
    expect(new Set(shapes).size).toBe(4);
  });
});

describe("<SystemsMap>", () => {
  it("hides the diagram from assistive technology", () => {
    const { container } = render(<SystemsMap nodes={nodes} edges={edges} />);
    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg?.querySelectorAll("line")).toHaveLength(edges.length);
  });

  it("draws mono text at 12 units or more and edge labels without a background chip", () => {
    const { container } = render(<SystemsMap nodes={nodes} edges={edges} />);
    const sizes = [...container.querySelectorAll("svg text")].map((text) =>
      Number(text.getAttribute("font-size")),
    );
    expect(sizes.length).toBeGreaterThan(0);
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(12);
    expect(container.querySelectorAll("[data-edge-label]")).toHaveLength(3);
    expect(container.querySelector("svg rect")).toBeNull();
  });

  it("switches between the diagram and the text version at a 920px container (D-056)", () => {
    const { container } = render(<SystemsMap nodes={nodes} edges={edges} />);
    expect(container.querySelector("figure")?.className).toContain("@container");
    const svg = container.querySelector("svg");
    expect(svg?.getAttribute("class")).toContain("hidden");
    expect(svg?.getAttribute("class")).toContain("@[57.5rem]:block");
    expect(container.querySelector("[data-systems-map-text]")?.className).toBe(
      "@[57.5rem]:visually-hidden",
    );
    expect(container.innerHTML).not.toContain("@2xl:");
  });

  it("lists every part with its kind in the text version", () => {
    render(<SystemsMap nodes={nodes} edges={edges} />);
    const [parts] = screen.getAllByRole("list");
    const items = within(parts!).getAllByRole("listitem");
    expect(items.map((item) => item.textContent)).toEqual([
      "PersonBuyer",
      "AppMobile app",
      "ServiceMatching agent",
      "DataListings",
    ]);
    expect(screen.getByText(site.caseStudy.systemsMap.partsLabel)).toBeInTheDocument();
  });

  it("lists every connection, with its label when it has one", () => {
    render(<SystemsMap nodes={nodes} edges={edges} />);
    const [, connections] = screen.getAllByRole("list");
    const items = within(connections!).getAllByRole("listitem");
    expect(items.map((item) => item.textContent)).toEqual([
      "Buyer →  to Mobile app: searches",
      "Mobile app →  to Matching agent: asks",
      "Matching agent →  to Mobile app: answers",
      "Matching agent →  to Listings",
    ]);
  });

  it("leaves the connections list out when there are no edges", () => {
    render(<SystemsMap nodes={nodes} edges={[]} />);
    expect(screen.getAllByRole("list")).toHaveLength(1);
    expect(screen.queryByText(site.caseStudy.systemsMap.connectionsLabel)).toBeNull();
  });

  it("shows the caption when given", () => {
    render(<SystemsMap nodes={nodes} edges={edges} caption="How a match is made." />);
    expect(screen.getByRole("figure")).toHaveTextContent("How a match is made.");
  });

  describe("with a todo note", () => {
    afterEach(() => {
      vi.unstubAllEnvs();
    });

    const todo = "TODO(feevol): confirm these connections";

    it("renders the map and the note where unconfirmed copy shows", () => {
      render(<SystemsMap nodes={nodes} edges={edges} todo={todo} />);
      expect(screen.getByRole("figure")).toHaveAttribute("data-todo", "gap");
      expect(screen.getByText(todo)).toBeInTheDocument();
    });

    it("renders nothing in a production build", () => {
      vi.stubEnv("NODE_ENV", "production");
      vi.stubEnv("NEXT_PUBLIC_SHOW_TODOS", "");
      vi.stubEnv("NEXT_PUBLIC_VERCEL_ENV", "");
      const { container } = render(<SystemsMap nodes={nodes} edges={edges} todo={todo} />);
      expect(container).toBeEmptyDOMElement();
    });

    it("has no data-todo attribute when the map is confirmed", () => {
      render(<SystemsMap nodes={nodes} edges={edges} />);
      expect(screen.getByRole("figure")).not.toHaveAttribute("data-todo");
    });
  });

  it("uses design tokens only: no hex colours and no dark: classes", () => {
    const html = renderToStaticMarkup(<SystemsMap nodes={nodes} edges={edges} />);
    expect(html).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(html).not.toContain("dark:");
  });

  it("throws on an edge to a missing node", () => {
    expect(() =>
      renderToStaticMarkup(<SystemsMap nodes={nodes} edges={[{ from: "buyer", to: "nope" }]} />),
    ).toThrow(/`to` points at "nope"/);
  });

  it("works inside MDX through the case study components", async () => {
    const source = `<SystemsMap
  nodes={[
    { id: "a", label: "Alpha", kind: "app", x: 0, y: 0 },
    { id: "b", label: "Beta", kind: "data", x: 1, y: 0 },
  ]}
  edges={[{ from: "a", to: "b", label: "writes" }]}
/>`;
    const element = await renderMdx(source, caseStudyComponents);
    const html = renderToStaticMarkup(element!);
    expect(html).toContain("<svg");
    expect(html).toContain("Alpha");
    expect(html).toContain("writes");
  });

  it("fails the MDX render when the map is invalid", async () => {
    const source = `<SystemsMap nodes={[{ id: "a", label: "Alpha", kind: "app", x: 0, y: 0 }]} edges={[{ from: "a", to: "z" }]} />`;
    const element = await renderMdx(source, caseStudyComponents);
    expect(() => renderToStaticMarkup(element!)).toThrow(/Invalid <SystemsMap>/);
  });
});
