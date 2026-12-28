import { type Comment, commentLimits, commentSubject } from "@/lib/comment";
import { site } from "@/content/site";

const MAX_BYTES = 10_000;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

/**
 * Sends per visitor. Each server instance keeps its own count, so this slows a flood and does not
 * stop one; the email service's daily limit is the hard stop.
 */
const recent = new Map<string, number[]>();

function isFlooding(visitor: string): boolean {
  const now = Date.now();
  for (const [key, times] of recent) {
    if (times.every((time) => now - time > WINDOW_MS)) recent.delete(key);
  }
  const times = (recent.get(visitor) ?? []).filter((time) => now - time <= WINDOW_MS);
  if (times.length >= MAX_PER_WINDOW) return true;
  recent.set(visitor, [...times, now]);
  return false;
}

/** Browsers always send Origin with a POST, so another site's page cannot use this. */
function isFromThisSite(request: Request): boolean {
  const origin = request.headers.get("origin");
  return origin !== null && URL.parse(origin)?.host === request.headers.get("host");
}

function parse(text: string): (Comment & { website: string }) | null {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof data !== "object" || data === null) return null;
  const read = (key: string) => {
    const value = (data as Record<string, unknown>)[key];
    return typeof value === "string" ? value.trim() : "";
  };
  // A line break in the name or address could add its own mail headers.
  const name = read("name").replace(/\s+/g, " ");
  const email = read("email");
  const message = read("message");
  if (!message || message.length > commentLimits.message) return null;
  if (name.length > commentLimits.name || email.length > commentLimits.email) return null;
  if (email && !/^[^\s@<>,;"]+@[^\s@<>,;"]+$/.test(email)) return null;
  return { name, email, message, website: read("website") };
}

const reply = (status: number) => Response.json({ ok: status === 200 }, { status });

export async function POST(request: Request) {
  if (!isFromThisSite(request)) return reply(403);
  const text = await request.text();
  if (text.length > MAX_BYTES) return reply(413);
  const comment = parse(text);
  if (!comment) return reply(400);
  // Visitors cannot see this field, so only a bot fills it in. It is told all went well.
  if (comment.website) return reply(200);

  const key = process.env.RESEND_API_KEY;
  if (!key) return reply(503);
  const visitor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (isFlooding(visitor)) return reply(429);

  const { name, email, message } = comment;
  try {
    const sent = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        // Resend's shared address. It only delivers to the address that owns the Resend account.
        from: "Portfolio <onboarding@resend.dev>",
        to: site.email,
        subject: commentSubject(name),
        text: `${message}\n\nFrom: ${name || "no name"}\nEmail: ${email || "not given"}`,
        ...(email && { reply_to: email }),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (sent.ok) return reply(200);
    console.error("Comment not sent: Resend answered", sent.status);
  } catch (error) {
    console.error("Comment not sent:", error instanceof Error ? error.name : "unknown error");
  }
  return reply(502);
}
