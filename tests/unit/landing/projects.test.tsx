import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";

import { Projects } from "@/components/landing/projects/Projects";
import { toMiddle } from "@/components/landing/projects/useCarousel";

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({
    matches: true,
    addEventListener() {},
    removeEventListener() {},
  }));
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  Element.prototype.scrollTo = () => {};
  render(<Projects />);
});

const press = (label: string) => userEvent.click(screen.getByRole("button", { name: label }));

test("next and previous go round without an end", async () => {
  expect(screen.getByText(/1 of 4/)).toBeInTheDocument();
  await press("Previous project");
  expect(screen.getByText(/4 of 4/)).toHaveTextContent("UP Siyasat");
  await press("Next project");
  await press("Next project");
  expect(screen.getByText(/2 of 4/)).toHaveTextContent("Frizko");
});

test("arrow keys move the carousel", () => {
  fireEvent.keyDown(screen.getByRole("group", { name: "Screenshots" }), { key: "ArrowRight" });
  expect(screen.getByText(/2 of 4/)).toBeInTheDocument();
});

test("each screenshot is announced once, although the list repeats", () => {
  expect(screen.getAllByRole("img")).toHaveLength(4);
});

test("a position in any copy maps to the middle one", () => {
  expect([-1, 0, 3, 4, 7, 8, 11].map((position) => toMiddle(position, 4))).toEqual([
    7, 4, 7, 4, 7, 4, 7,
  ]);
});
