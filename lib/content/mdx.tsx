import { evaluate } from "@mdx-js/mdx";
import type { ComponentType, ReactElement } from "react";
import * as jsxRuntime from "react/jsx-runtime";

/**
 * Components that MDX content may use, by the name written in the file. Keys that are HTML
 * tag names (`a`, `h3`, `p` …) replace how that Markdown element renders.
 */
// Each component declares its own props, and MDX passes whatever the content author wrote,
// so no single props type fits the map. `any` here mirrors MDX's own `MDXComponents` type.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type MdxComponents = Record<string, ComponentType<any>>;

/**
 * Compiles an MDX string and returns it as a React element. Server only: it runs while
 * Next.js prerenders the page at build time, and the browser receives plain HTML. Nothing
 * is compiled or evaluated in the browser, so the production CSP (no `eval`) holds.
 *
 * A component used in the source but missing from `components` fails the build with
 * "Expected component `Name` to be defined".
 */
export async function renderMdx(
  source: string,
  components: MdxComponents = {},
): Promise<ReactElement> {
  const { default: Content } = await evaluate(source, {
    ...jsxRuntime,
    // The production JSX runtime is passed above, so compile for it in every mode.
    development: false,
  });
  return <Content components={components} />;
}

/**
 * `renderMdx` as an async Server Component:
 *
 *   <Mdx source={section.source} components={{ SystemsMap }} />
 */
export async function Mdx({
  source,
  components,
}: {
  source: string;
  components?: MdxComponents;
}): Promise<ReactElement> {
  return renderMdx(source, components);
}
