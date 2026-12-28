import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";

import GrowingBuilders from "@/components/chapters/GrowingBuilders";

const part = (name: string) => screen.getByRole("button", { name });

function openParts() {
  return screen
    .getAllByRole("button", { expanded: true })
    .map((button) => button.textContent)
    .filter(Boolean);
}

describe.each(["canvas", "stacked"] as const)("the server, %s", (layout) => {
  test("opens on community events and has one part open at a time", async () => {
    const user = userEvent.setup();
    render(<GrowingBuilders layout={layout} built />);
    expect(openParts()).toEqual(["community events"]);

    await user.hover(part("talks"));
    expect(openParts()).toEqual(["talks"]);
    await user.click(part("the team"));
    expect(openParts()).toEqual(["the team"]);
    // A second click must not leave the server without photos.
    await user.click(part("the team"));
    expect(openParts()).toEqual(["the team"]);
  });

  test("opens parts as the keyboard moves through them, showing only their photos", async () => {
    const user = userEvent.setup();
    render(<GrowingBuilders layout={layout} built />);
    await user.tab();
    expect(part("workshops")).toHaveFocus();
    expect(openParts()).toEqual(["workshops"]);

    const shown = document.getElementById(part("workshops").getAttribute("aria-controls")!);
    const hidden = document.getElementById(part("talks").getAttribute("aria-controls")!);
    expect(shown).not.toHaveClass("invisible");
    expect(hidden).toHaveClass("invisible");
  });
});

test("hovering or clicking the photos brings the next one to the front", async () => {
  const user = userEvent.setup();
  render(<GrowingBuilders layout="canvas" built />);
  const pile = part("Next photo: community events");
  const front = () =>
    [...pile.parentElement!.children].findIndex(
      (child) => (child as HTMLElement).style.zIndex === "2",
    );
  expect(front()).toBe(0);
  await user.hover(pile);
  expect(front()).toBe(1);
  await user.click(pile);
  expect(front()).toBe(2);
});

test("the hackathons part tells what Innovation Cup produced", async () => {
  const user = userEvent.setup();
  render(<GrowingBuilders layout="canvas" built />);
  await user.hover(part("hackathons"));
  const shown = document.getElementById(part("hackathons").getAttribute("aria-controls")!);
  expect(shown).not.toHaveClass("invisible");
  expect(shown).toHaveTextContent("Innovation Cup Mindanao");
  expect(shown).toHaveTextContent("120+ new founders");
  expect(shown).toHaveTextContent("25+ new projects and ventures");
});
