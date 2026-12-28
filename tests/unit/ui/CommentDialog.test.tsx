import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test } from "vitest";

import { CommentProvider, useComment } from "@/components/ui/CommentDialog";

function Page() {
  const { open } = useComment();
  return (
    <>
      <input aria-label="Ask" />
      <input aria-label="Night" type="range" />
      <button onClick={() => open("Come speak at our event")}>Invite</button>
    </>
  );
}

const dialog = () => screen.queryByRole("dialog");

beforeEach(() => {
  localStorage.clear();
  render(
    <CommentProvider>
      <Page />
    </CommentProvider>,
  );
});

test("C opens the dialog with an empty, focused message", async () => {
  await userEvent.keyboard("c");
  expect(dialog()).toBeVisible();
  const message = screen.getByLabelText("Your message");
  expect(message).toHaveFocus();
  expect(message).toHaveValue("");
});

test("C does nothing while the visitor is typing", async () => {
  await userEvent.type(screen.getByLabelText("Ask"), "c");
  expect(dialog()).toBeNull();
  expect(screen.getByLabelText("Ask")).toHaveValue("c");
});

test("C works from a slider, which takes no text", async () => {
  screen.getByLabelText("Night").focus();
  await userEvent.keyboard("c");
  expect(dialog()).toBeVisible();
});

test.each(["Control", "Meta", "Alt", "Shift"])("%s+C is left to the browser", async (key) => {
  await userEvent.keyboard(`{${key}>}c{/${key}}`);
  expect(dialog()).toBeNull();
});

test("open(prefill) carries text over, and C keeps that draft", async () => {
  await userEvent.click(screen.getByText("Invite"));
  expect(screen.getByLabelText("Your message")).toHaveValue("Come speak at our event");
  await userEvent.click(screen.getByRole("button", { name: "Close" }));
  expect(dialog()).toBeNull();
  await userEvent.keyboard("c");
  expect(screen.getByLabelText("Your message")).toHaveValue("Come speak at our event");
});

test("the shortcut can be switched off", async () => {
  await userEvent.keyboard("c");
  await userEvent.click(screen.getByRole("checkbox"));
  await userEvent.click(screen.getByRole("button", { name: "Close" }));
  await userEvent.keyboard("c");
  expect(dialog()).toBeNull();
});
