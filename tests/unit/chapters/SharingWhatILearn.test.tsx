import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import { WorkshopStack } from "@/components/chapters/sharing-what-i-learn/WorkshopStack";

const screenPhoto = () => screen.getByRole("button", { name: /beside a screen/ });
const stack = (container: HTMLElement) => container.firstElementChild!;
const inFront = (button: HTMLElement) => button.closest(".absolute.z-1") !== null;

test("on touch the first tap fans the photos out and the next brings one to the front", () => {
  const { container } = render(<WorkshopStack />);
  const tap = () => {
    fireEvent.pointerDown(screenPhoto(), { pointerType: "touch" });
    fireEvent.click(screenPhoto());
  };
  tap();
  expect(stack(container)).toHaveAttribute("data-open");
  expect(inFront(screenPhoto())).toBe(false);
  tap();
  expect(inFront(screenPhoto())).toBe(true);
});

test("the keyboard fans it out, reaches both photos and closes it on the way out", async () => {
  const user = userEvent.setup();
  const { container } = render(<WorkshopStack />);
  await user.tab();
  expect(stack(container)).toHaveAttribute("data-open");
  await user.tab();
  expect(screenPhoto()).toHaveFocus();
  expect(stack(container)).toHaveAttribute("data-open");
  await user.keyboard("{Enter}");
  expect(inFront(screenPhoto())).toBe(true);
  await user.tab();
  expect(stack(container)).not.toHaveAttribute("data-open");
});
