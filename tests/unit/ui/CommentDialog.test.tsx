import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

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

afterEach(() => vi.unstubAllGlobals());

beforeEach(() => {
  localStorage.clear();
  render(
    <CommentProvider>
      <Page />
    </CommentProvider>,
  );
});

test("C opens the dialog with an empty message, on the first field", async () => {
  await userEvent.keyboard("c");
  expect(dialog()).toBeVisible();
  const message = screen.getByLabelText("Your message");
  expect(screen.getByLabelText("Your name")).toHaveFocus();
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

async function sendWith(ok: boolean) {
  const fetch = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(
    async () => new Response(null, { status: ok ? 200 : 502 }),
  );
  vi.stubGlobal("fetch", fetch);
  await userEvent.keyboard("c");
  await userEvent.type(screen.getByLabelText("Your name"), "Ana");
  await userEvent.type(screen.getByLabelText("Your email"), "ana@example.com");
  await userEvent.type(screen.getByLabelText("Your message"), "Hi Feevol");
  await userEvent.click(screen.getByRole("button", { name: "Send inquiry" }));
  return fetch;
}

test("a sent message is confirmed and cleared", async () => {
  const fetch = await sendWith(true);
  expect(await screen.findByText(/^Sent!/)).toBeVisible();
  expect(screen.getByLabelText("Your message")).toHaveValue("");
  expect(JSON.parse(String(fetch.mock.calls[0]![1].body))).toEqual({
    name: "Ana",
    email: "ana@example.com",
    message: "Hi Feevol",
    website: "",
  });
});

test("a message that fails to send is kept, with the mail app as a way out", async () => {
  await sendWith(false);
  const link = await screen.findByRole("link", { name: "send it from your mail app" });
  expect(link).toHaveAttribute("href", expect.stringContaining("body=Hi%20Feevol"));
  expect(screen.getByLabelText("Your message")).toHaveValue("Hi Feevol");
});

test("name and email have to be filled in", async () => {
  await userEvent.keyboard("c");
  expect(screen.getByLabelText("Your name")).toBeRequired();
  expect(screen.getByLabelText("Your email")).toBeRequired();
});
