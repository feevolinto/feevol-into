import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";

import GrowingBuilders from "@/components/chapters/GrowingBuilders";

const part = (name: string) => screen.getByRole("button", { name });
const cup = () => screen.getByRole("button", { name: /Innovation Cup/ });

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

test("a tap opens the Innovation Cup results and another closes them", () => {
  render(<GrowingBuilders layout="stacked" built />);
  const tap = () => {
    fireEvent.pointerDown(cup(), { pointerType: "touch" });
    fireEvent.click(cup(), { detail: 1 });
  };
  tap();
  expect(cup()).toHaveAttribute("aria-expanded", "true");
  tap();
  expect(cup()).toHaveAttribute("aria-expanded", "false");
});

test("a mouse click does not close the results the hover opened, and Escape does", async () => {
  const user = userEvent.setup();
  render(<GrowingBuilders layout="stacked" built />);
  await user.click(cup());
  expect(cup()).toHaveAttribute("aria-expanded", "true");
  await user.keyboard("{Escape}");
  expect(cup()).toHaveAttribute("aria-expanded", "false");
});
