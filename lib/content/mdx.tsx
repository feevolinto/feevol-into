import { evaluate } from "@mdx-js/mdx";
import type { ComponentType, ReactElement } from "react";
import * as jsxRuntime from "react/jsx-runtime";

import { isTodo, showTodos } from "./todo";

/**
 * Components that MDX content may use, by the name written in the file. Keys that are HTML
 * tag names (`a`, `h3`, `p` …) replace how that Markdown element renders.
 */
// Each component declares its own props, and MDX passes whatever the content author wrote,
// so no single props type fits the map. `any` here mirrors MDX's own `MDXComponents` type.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type MdxComponents = Record<string, ComponentType<any>>;

/** The parts of a Markdown syntax tree node this file reads or writes. */
type MarkdownNode = {
  type: string;
  value?: string;
  children?: MarkdownNode[];
  /** Props of a component written in the MDX: a string, or an expression with its source. */
  attributes?: { value?: string | { value?: string } | null }[];
  data?: { hProperties?: Record<string, string> };
};

/** The text of a block: its own text, its children's, and the props of a component. */
function textOf(node: MarkdownNode): string {
  const props = (node.attributes ?? []).map((attribute) =>
    typeof attribute.value === "string" ? attribute.value : (attribute.value?.value ?? ""),
  );
  return [node.value ?? "", ...props, ...(node.children ?? []).map(textOf)].join(" ");
}

function stripDraftPrefixes(node: MarkdownNode): void {
  if (node.type === "text" && node.value !== undefined) {
    node.value = node.value.replace(/TODO\(feevol\) draft:[ \t]*/g, "");
  }
  node.children?.forEach(stripDraftPrefixes);
}

/** Containers are filtered child by child; every other block is kept or dropped whole. */
const CONTAINERS = new Set(["root", "list", "blockquote", "table"]);

/**
 * Applies the unconfirmed-copy rule to the blocks of one MDX source. Returns the blocks
 * that stay. A container left with no children is dropped too.
 */
function filterBlocks(nodes: MarkdownNode[], show: boolean): MarkdownNode[] {
  return nodes.filter((node) => {
    if (CONTAINERS.has(node.type)) {
      node.children = filterBlocks(node.children ?? [], show);
      return node.children.length > 0;
    }
    const text = textOf(node);
    if (!isTodo(text)) return true;
    if (!show) return false;
    const kind = text.includes("TODO(feevol) draft:") ? "draft" : "gap";
    stripDraftPrefixes(node);
    node.data = { ...node.data, hProperties: { ...node.data?.hProperties, "data-todo": kind } };
    return true;
  });
}

/**
 * Compiles an MDX string and returns it as a React element, or `null` when nothing is
 * left to show. Server only: it runs while Next.js prerenders the page at build time, and
 * the browser receives plain HTML. Nothing is compiled or evaluated in the browser, so the
 * production CSP (no `eval`) holds.
 *
 * Unconfirmed copy (rulings D-030 and D-033) is handled block by block. A block is a
 * paragraph, a heading, a list item, a table row or a component. Any block whose text
 * contains `TODO(feevol)`:
 * - in a production build is left out, and so is a list or quote it leaves empty;
 * - where unconfirmed copy shows, renders with `data-todo="gap"` or `data-todo="draft"`,
 *   and a draft loses its `TODO(feevol) draft:` prefix.
 * Write the marker at the start of the paragraph or list item it applies to. A component
 * is unconfirmed when its content or any of its props contains the marker, for example
 * `<SystemsMap todo="TODO(feevol): confirm these connections" … />`. A heading
 * above a block that is still a TODO stays, so keep headings out of unconfirmed parts or
 * mark the heading too.
 *
 * A component used in the source but missing from `components` fails the build with
 * "Expected component `Name` to be defined".
 */
export async function renderMdx(
  source: string,
  components: MdxComponents = {},
): Promise<ReactElement | null> {
  const show = showTodos();
  let empty = false;
  const applyTodoRule = () => (tree: MarkdownNode) => {
    tree.children = filterBlocks(tree.children ?? [], show);
    empty = tree.children.length === 0;
  };

  const { default: Content } = await evaluate(source, {
    ...jsxRuntime,
    // The production JSX runtime is passed above, so compile for it in every mode.
    development: false,
    remarkPlugins: [applyTodoRule],
  });
  return empty ? null : <Content components={components} />;
}

/**
 * `renderMdx` as an async Server Component. Renders nothing when no block is left:
 *
 *   <Mdx source={section.source} components={{ SystemsMap }} />
 */
export async function Mdx({
  source,
  components,
}: {
  source: string;
  components?: MdxComponents;
}): Promise<ReactElement | null> {
  return renderMdx(source, components);
}
