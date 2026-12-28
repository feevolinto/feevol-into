import { expect, test } from "vitest";

import { buildCommentLink } from "@/lib/comment";

test("the message survives the trip through a mail link", () => {
  const link = new URL(buildCommentLink({ name: " Ana & Co ", message: "50% off? #1\nline two" }));
  expect(link.protocol).toBe("mailto:");
  expect(link.pathname).toBe("intofeevol@gmail.com");
  expect(link.searchParams.get("subject")).toBe("Inquiry from Ana & Co");
  expect(link.searchParams.get("body")).toBe("50% off? #1\r\nline two");
  expect([...link.searchParams.keys()]).toEqual(["subject", "body"]);
});

test("spaces are encoded as %20, because mail apps show a plus sign as is", () => {
  expect(buildCommentLink({ message: "hi there" })).toContain("body=hi%20there");
});

test("the name is optional", () => {
  const link = new URL(buildCommentLink({ name: "  ", message: "hi" }));
  expect(link.searchParams.get("subject")).toBe("Inquiry from your portfolio");
});
