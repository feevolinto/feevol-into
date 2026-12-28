import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";

import WhatsNext from "@/components/chapters/WhatsNext";
import { CommentProvider } from "@/components/ui/CommentDialog";

const send = () => userEvent.click(screen.getByRole("button", { name: "Send" }));
const idea = () => screen.getByRole("textbox", { name: "Your message", hidden: false });
const dialogMessage = () => document.querySelector<HTMLTextAreaElement>("dialog textarea")!;

test.each(["canvas", "stacked"] as const)("%s: Send carries the text over", async (layout) => {
  render(
    <CommentProvider>
      <WhatsNext layout={layout} built />
    </CommentProvider>,
  );
  await userEvent.type(idea(), "  a ferry tracker ");
  await send();
  expect(screen.getByRole("dialog")).toBeVisible();
  expect(dialogMessage()).toHaveValue("a ferry tracker");
});

test("with nothing typed, an earlier draft stays", async () => {
  render(
    <CommentProvider>
      <WhatsNext layout="stacked" built />
    </CommentProvider>,
  );
  dialogMessage().value = "earlier";
  await send();
  expect(screen.getByRole("dialog")).toBeVisible();
  expect(dialogMessage()).toHaveValue("earlier");
});
