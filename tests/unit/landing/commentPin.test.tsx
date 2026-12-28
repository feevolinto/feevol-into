import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import Experience from "@/components/landing/answers/Experience";
import { CommentPin } from "@/components/landing/hero/CommentPin";
import { cardId } from "@/components/landing/showEntry";
import { FEEVOL_CALL } from "@/lib/feevol";

const called = vi.fn();

beforeEach(() => {
  // jsdom has none of these.
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  Element.prototype.scrollIntoView = vi.fn();
  Element.prototype.animate = vi.fn();
  window.addEventListener(FEEVOL_CALL, called);
});

afterEach(() => {
  window.removeEventListener(FEEVOL_CALL, called);
  called.mockClear();
  vi.unstubAllGlobals();
});

const press = (name: string) => fireEvent.click(screen.getByText(name, { selector: "button" }));

test("the pin opens and shuts by press", () => {
  render(<CommentPin />);
  const pin = screen.getByRole("button", { name: "Feevol’s credentials" });
  expect(pin).toHaveAttribute("aria-expanded", "false");
  fireEvent.click(pin);
  expect(pin).toHaveAttribute("aria-expanded", "true");
  fireEvent.blur(pin);
  expect(pin).toHaveAttribute("aria-expanded", "false");
});

test("the certification goes to its certificate, and calls Feevol's cursor there", () => {
  render(
    <>
      <CommentPin />
      <Experience />
    </>,
  );
  press("AWS Certified Cloud Practitioner");
  expect(screen.getByRole("button", { name: "Certifications" })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  const card = document.getElementById(cardId("cloud-practitioner"));
  expect(card).toHaveFocus();
  expect(called).toHaveBeenCalledOnce();
  expect(called.mock.calls[0]?.[0].detail.element).toBe(card);
});

test("the scholarship goes to its entry, without the cursor", () => {
  render(
    <>
      <CommentPin />
      <Experience />
    </>,
  );
  press("Aboitiz Scholar");
  expect(screen.getByRole("button", { name: "Education" })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  const entry = screen.getByRole("button", { name: /Aboitiz Future Leaders Scholar/ });
  expect(entry).toHaveAttribute("aria-pressed", "true");
  expect(entry).toHaveFocus();
  expect(called).not.toHaveBeenCalled();
});
