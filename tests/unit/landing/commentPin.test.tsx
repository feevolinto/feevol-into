import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { CommentPin } from "@/components/landing/hero/CommentPin";

test("the pin says it all to a screen reader, and opens and shuts by press", () => {
  render(<CommentPin />);
  const pin = screen.getByRole("button", { name: "AWS Cloud Practitioner · Aboitiz Scholar" });
  expect(pin).toHaveAttribute("aria-expanded", "false");
  fireEvent.click(pin);
  expect(pin).toHaveAttribute("aria-expanded", "true");
  fireEvent.blur(pin);
  expect(pin).toHaveAttribute("aria-expanded", "false");
});
