import { act, fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import Community from "@/components/landing/answers/Community";
import { slotOf } from "@/components/landing/community/CardFan";

const card = (title: string) => screen.getByRole("heading", { name: title }).closest("li")!;

test("six cards: two on each side of the front one, and one behind", () => {
  expect([0, 1, 2, 3, 4, 5].map((index) => slotOf(index, 2, 6))).toEqual([-2, -1, 0, 1, 2, 3]);
  expect([0, 1, 2, 3, 4, 5].map((index) => slotOf(index, 5, 6))).toEqual([1, 2, 3, -2, -1, 0]);
});

test("Community Day starts in front, and pressing it opens its photo", () => {
  render(<Community />);
  expect(card("Community Day")).toHaveAttribute("data-slot", "0");
  const button = screen.getByRole("button", { name: "Community Day: whole photo" });
  fireEvent.click(button);
  expect(button).toHaveAttribute("aria-expanded", "true");
  fireEvent.click(button);
  expect(button).toHaveAttribute("aria-expanded", "false");
});

test("pressing another card brings it to the front, and the hidden one can follow", () => {
  render(<Community />);
  fireEvent.click(screen.getByRole("button", { name: "Bring Meetups to the front" }));
  expect(card("Meetups")).toHaveAttribute("data-slot", "0");
  fireEvent.click(screen.getByRole("button", { name: "Bring Core team to the front" }));
  expect(card("Core team")).toHaveAttribute("data-slot", "0");
});

test("the arrows step through the cards and go round at the ends", () => {
  render(<Community />);
  fireEvent.click(screen.getByRole("button", { name: "Next card" }));
  expect(card("Workshops")).toHaveAttribute("data-slot", "0");
  for (let i = 0; i < 4; i++)
    fireEvent.click(screen.getByRole("button", { name: "Previous card" }));
  expect(card("Core team")).toHaveAttribute("data-slot", "0");
  fireEvent.click(screen.getByRole("button", { name: "Next card" }));
  expect(card("Meetups")).toHaveAttribute("data-slot", "0");
});

test("Meetups holds the three meetups by name", () => {
  render(<Community />);
  for (const name of ["mini meetup", "TD meetup", "year-end meetup"])
    expect(card("Meetups")).toHaveTextContent(name);
});

test("Workshops goes through its topics while it is open", () => {
  vi.useFakeTimers();
  render(<Community />);
  const line = () => card("Workshops").querySelector("h3 + p");
  expect(line()).toHaveTextContent("AWS · AI");
  fireEvent.pointerEnter(card("Workshops"), { pointerType: "mouse" });
  expect(line()).toHaveTextContent("Machine learning");
  act(() => vi.advanceTimersByTime(1400));
  expect(line()).toHaveTextContent("Data analytics");
  fireEvent.pointerLeave(card("Workshops"), { pointerType: "mouse" });
  expect(line()).toHaveTextContent("AWS · AI");
  vi.useRealTimers();
});
