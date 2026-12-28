import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import Competitions from "@/components/chapters/Competitions";

// Vitest loads no stylesheet, so give the one class that hides things its meaning.
beforeEach(() => {
  vi.useFakeTimers();
  document.head.innerHTML = "<style>.invisible { visibility: hidden }</style>";
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  document.head.innerHTML = "";
});

const photo = (name: RegExp) => screen.getByRole("button", { name });
const field = () => screen.getByRole("textbox", { name: "Text your catch" });
const results = () => screen.queryByRole("heading", { name: "Top 3 in this sample" });

function send(text: string) {
  fireEvent.change(field(), { target: { value: text } });
  fireEvent.click(screen.getByRole("button", { name: "Send" }));
}

function wait(ms: number) {
  act(() => vi.advanceTimersByTime(ms));
}

test.each(["canvas", "stacked"] as const)(
  "%s: choosing a photo changes the text, panel and result",
  (layout) => {
    render(<Competitions layout={layout} built />);
    expect(photo(/^Frizko at Enactus/)).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Top 30")).toBeVisible();

    fireEvent.click(photo(/^Subay Hackathon/));
    expect(photo(/^Frizko at Enactus/)).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText(/also took 1st runner-up/)).toBeVisible();
    expect(screen.getByText("runner-up")).toBeVisible();
    expect(screen.getByText("Top 30")).not.toBeVisible();
    expect(field()).toBeVisible();

    fireEvent.click(photo(/^ProVision/));
    expect(screen.getByText("Smart inventory")).toBeVisible();
    expect(screen.getByText("Top 5")).toBeVisible();
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.queryByRole("button", { name: "Send" })).toBeNull();
  },
);

test("the chat repeats the catch, shows its steps, then the results", () => {
  render(<Competitions layout="stacked" built />);
  send("  Bangus 20 kilos ");

  expect(photo(/^Bangus 20 kilos/)).toBeVisible();
  expect(field()).toHaveValue("");
  expect(results()).toBeNull();
  expect(screen.getByRole("status")).toHaveTextContent("Thinking…");

  wait(900);
  expect(screen.getByText("20 kg of bangus, needs cold storage")).toBeVisible();
  expect(results()).toBeNull();

  wait(900);
  expect(screen.getByText("Sample location: General Santos")).toBeVisible();
  expect(results()).toBeVisible();
});

test("a second message replaces one that is still running", () => {
  render(<Competitions layout="stacked" built />);
  send("Tuna 5kg");
  wait(1700);
  send("Squid 9kg");

  wait(200);
  expect(screen.queryByText(/tuna, needs/)).toBeNull();
  expect(results()).toBeNull();

  wait(700);
  expect(screen.getByText("9 kg of squid, needs cold storage")).toBeVisible();
  expect(results()).toBeNull();
  wait(900);
  expect(results()).toBeVisible();
});

test("an empty message asks for a catch and leaves the conversation alone", () => {
  render(<Competitions layout="stacked" built />);
  send("   ");
  expect(screen.getByRole("alert")).toHaveTextContent("Type a catch first");
  expect(field()).toHaveFocus();
  expect(field()).toHaveAttribute("aria-invalid", "true");
  expect(results()).toBeVisible();

  fireEvent.change(field(), { target: { value: "Tuna" } });
  expect(screen.getByRole("alert")).toBeEmptyDOMElement();
});

test("missing cold storage facts are todos, and generic samples in production", () => {
  const { unmount } = render(<Competitions layout="stacked" built />);
  expect(screen.getByText("Todo: Cold storage name 1")).toBeVisible();
  unmount();

  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("NEXT_PUBLIC_SHOW_TODOS", "");
  render(<Competitions layout="stacked" built />);
  const rows = within(results()!.parentElement!).getAllByRole("listitem");
  expect(rows.map((row) => row.textContent)).toEqual([
    "1Cold storage 1Sample result",
    "2Cold storage 2Sample result",
    "3Cold storage 3Sample result",
  ]);
});
