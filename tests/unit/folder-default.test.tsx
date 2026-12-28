import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { Folder } from "@/components/ui/Folder";

test("a folder that starts open closes when another folder is used", () => {
  render(
    <>
      <Folder defaultOpen label="first" tone="sky" photos={["ai-workshop", "bros"]} href="#a" />
      <Folder label="second" tone="lime" photos={["ai-workshop", "bros"]} href="#b" />
    </>,
  );
  const first = screen.getByRole("link", { name: "first" });
  expect(first).toHaveAttribute("data-open");
  fireEvent.pointerOver(screen.getByRole("link", { name: "second" }));
  expect(first).not.toHaveAttribute("data-open");
});
