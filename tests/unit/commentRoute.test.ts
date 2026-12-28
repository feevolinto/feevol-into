import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { POST } from "@/app/api/comment/route";

const resend = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(
  async () => new Response("{}"),
);

let visitor = 0;

function post(body: unknown, headers: Record<string, string> = {}) {
  const values = new Headers({
    host: "site.test",
    origin: "https://site.test",
    "x-forwarded-for": `10.0.0.${visitor}`,
    ...headers,
  });
  // Request drops Host and Origin, which only a browser may set.
  return POST({ headers: values, text: async () => JSON.stringify(body) } as Request);
}

beforeEach(() => {
  visitor += 1;
  resend.mockClear();
  vi.stubGlobal("fetch", resend);
  vi.stubEnv("RESEND_API_KEY", "test-key");
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => vi.unstubAllGlobals());

const sentMail = () => JSON.parse(String(resend.mock.calls[0]![1].body));

test("emails the comment to Feevol, and a reply goes to the visitor", async () => {
  const response = await post({
    name: "Ana\r\nBcc: x@y.z",
    email: "ana@example.com",
    message: "hi",
  });
  expect(response.status).toBe(200);
  expect(sentMail()).toMatchObject({
    to: "intofeevol@gmail.com",
    subject: "Comment from Ana Bcc: x@y.z",
    reply_to: "ana@example.com",
  });
  expect(sentMail().text).toContain("hi");
});

test("name and email are optional", async () => {
  expect((await post({ message: "hi" })).status).toBe(200);
  expect(sentMail()).not.toHaveProperty("reply_to");
});

test.each([
  ["no message", { message: "  " }],
  ["a message that is too long", { message: "a".repeat(1501) }],
  ["a broken address", { message: "hi", email: "a@b.c, d@e.f" }],
  ["something that is not a comment", null],
])("turns away %s", async (_name, body) => {
  expect((await post(body)).status).toBe(400);
  expect(resend).not.toHaveBeenCalled();
});

test("turns away other sites", async () => {
  expect((await post({ message: "hi" }, { origin: "https://other.test" })).status).toBe(403);
  expect(resend).not.toHaveBeenCalled();
});

test("a bot that fills in the hidden field sends nothing", async () => {
  expect((await post({ message: "hi", website: "spam.test" })).status).toBe(200);
  expect(resend).not.toHaveBeenCalled();
});

test("stops one visitor after five messages", async () => {
  for (let i = 0; i < 5; i++) expect((await post({ message: "hi" })).status).toBe(200);
  expect((await post({ message: "hi" })).status).toBe(429);
  expect(resend).toHaveBeenCalledTimes(5);
});

test("says so when it cannot send", async () => {
  resend.mockResolvedValueOnce(new Response("{}", { status: 403 }));
  expect((await post({ message: "hi" })).status).toBe(502);
  vi.stubEnv("RESEND_API_KEY", "");
  expect((await post({ message: "hi" })).status).toBe(503);
});
