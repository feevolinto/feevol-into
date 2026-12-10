import { render, screen, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { caseStudyComponents } from "@/components/case-study/mdx-components";
import { SystemsMap } from "@/components/case-study/SystemsMap";
import {
  NODE_WIDTH,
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
});

describe("wrapLabel", () => {
  it("keeps a short label on one line and wraps a long one at word breaks", () => {
    expect(wrapLabel("Buyer", 18, 3)).toEqual(["Buyer"]);
    expect(wrapLabel("Mobile app with a long name", 18, 3)).toEqual([
      "Mobile app with a",
      "long name",
    ]);
  });

  it("never returns more lines than allowed and never drops a word", () => {
    const lines = wrapLabel("one two three four five six seven eight nine ten", 8, 2);
    expect(lines).toHaveLength(2);
    expect(lines.join(" ")).toBe("one two three four five six seven eight nine ten");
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

  it("keeps every node inside the drawing", () => {
    for (const node of layout.nodes) {
      expect(node.left).toBeGreaterThanOrEqual(0);
      expect(node.left + NODE_WIDTH).toBeLessThanOrEqual(layout.width);
      expect(node.top + layout.nodeHeight).toBeLessThanOrEqual(layout.height);
    }
  });

  it("stays within 760 units for three columns, so it is legible at 672px", () => {
    expect(layout.width).toBeLessThanOrEqual(760);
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

  it("lifts the label of a horizontal arrow off the line", () => {
    const edge = layout.edges[0]!;
    expect(edge.labelCentre.y + edge.labelHeight / 2).toBeLessThan(edge.start.y);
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
