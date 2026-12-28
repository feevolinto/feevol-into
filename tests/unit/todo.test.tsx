import { render } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { Todo } from "@/components/ui/Todo";
import { isShown } from "@/lib/todo";

const missing = { todo: "Scholarship dates" };

test("a missing fact is noted outside production", () => {
  const { container } = render(<Todo value={missing} />);
  expect(container).toHaveTextContent("Scholarship dates");
  expect(isShown(missing)).toBe(true);
});

test("a production build renders nothing for it", () => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("NEXT_PUBLIC_SHOW_TODOS", "");
  const { container } = render(<Todo value={missing} />);
  expect(container).toBeEmptyDOMElement();
  expect(isShown(missing)).toBe(false);
});

test("a preview build shows it when asked to", () => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("NEXT_PUBLIC_SHOW_TODOS", "1");
  const { container } = render(<Todo value={missing} />);
  expect(container).toHaveTextContent("Scholarship dates");
});

test("a known fact always shows", () => {
  vi.stubEnv("NODE_ENV", "production");
  const { container } = render(<Todo value="2026" />);
  expect(container).toHaveTextContent("2026");
});
