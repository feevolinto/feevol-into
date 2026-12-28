import { createEvent, fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { Folder } from "@/components/ui/Folder";

function tap(element: HTMLElement) {
  fireEvent.pointerDown(element, { pointerType: "touch" });
  const click = createEvent.click(element);
  fireEvent(element, click);
  return click;
}

test("on touch the first tap opens the folder and the second follows the link", () => {
  render(<Folder label="UP for CS" tone="lime" photos={["siyasat-team"]} href="#up-for-cs" />);
  const link = screen.getByRole("link", { name: "UP for CS" });

  expect(tap(link).defaultPrevented).toBe(true);
  expect(link).toHaveAttribute("data-open");
  expect(tap(link).defaultPrevented).toBe(false);
});

test("a tap elsewhere closes it, and a keyboard click goes straight through", () => {
  render(<Folder label="UP for CS" tone="lime" photos={["siyasat-team"]} href="#up-for-cs" />);
  const link = screen.getByRole("link");
  tap(link);
  fireEvent.pointerDown(document.body, { pointerType: "touch" });
  expect(link).not.toHaveAttribute("data-open");

  const click = createEvent.click(link);
  fireEvent(link, click);
  expect(click.defaultPrevented).toBe(false);
});
