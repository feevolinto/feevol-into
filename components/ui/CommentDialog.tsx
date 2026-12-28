"use client";

import {
  type FormEvent,
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { CopyEmail } from "@/components/ui/CopyEmail";
import { pillButton } from "@/components/ui/Pill";
import { CloseIcon } from "@/components/ui/icons";
import {
  buildCommentLink,
  commentLimits,
  isCommentShortcut,
  isShortcutEnabled,
  sendComment,
  setShortcutEnabled,
} from "@/lib/comment";

type CommentApi = {
  /** Opens the dialog. A prefill replaces the message; without one, an earlier draft stays. */
  open: (prefill?: string) => void;
};

const CommentContext = createContext<CommentApi | null>(null);

export function useComment(): CommentApi {
  const api = useContext(CommentContext);
  if (!api) throw new Error("useComment needs a CommentProvider above it");
  return api;
}

const field = "mt-1.5 block w-full rounded-xl border border-mute bg-bg px-4 py-3 text-base text-fg";

export function CommentProvider({ children }: { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const name = useRef<HTMLInputElement>(null);
  const message = useRef<HTMLTextAreaElement>(null);
  const shortcut = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [mailLink, setMailLink] = useState("");

  const open = useCallback((prefill?: string) => {
    if (!dialog.current || !message.current || !shortcut.current) return;
    if (prefill !== undefined) message.current.value = prefill;
    shortcut.current.checked = isShortcutEnabled();
    setState((now) => (now === "sending" ? now : "idle"));
    if (!dialog.current.open) dialog.current.showModal();
    (name.current?.value ? message.current : name.current)?.focus();
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (dialog.current?.open || !isCommentShortcut(event) || !isShortcutEnabled()) return;
      event.preventDefault(); // or the C would land in the form
      open();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;
    const data = new FormData(event.currentTarget);
    const read = (key: string) => String(data.get(key) ?? "");
    const comment = { name: read("name"), email: read("email"), message: read("message") };
    setState("sending");
    if (await sendComment({ ...comment, website: read("website") })) {
      // Only what was sent: they may have typed on meanwhile.
      if (message.current?.value === comment.message) message.current.value = "";
      setState("sent");
    } else {
      setMailLink(buildCommentLink(comment));
      setState("failed");
    }
  }

  const api = useMemo(() => ({ open }), [open]);

  return (
    <CommentContext value={api}>
      {children}
      <dialog
        ref={dialog}
        aria-labelledby="comment-title"
        onClick={(event) => {
          // The form covers the dialog, so a click on the dialog itself is on the backdrop.
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="m-auto w-[min(34rem,calc(100%-2rem))] translate-y-2 rounded-3xl bg-panel text-fg opacity-0 transition transition-discrete backdrop:bg-ink/60 open:translate-y-0 open:opacity-100 starting:open:translate-y-2 starting:open:opacity-0"
      >
        <form onSubmit={send} className="p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <h2 id="comment-title" className="text-2xl sm:text-3xl">
              Let’s work together
            </h2>
            <button
              type="button"
              aria-label="Close"
              onClick={() => dialog.current?.close()}
              className="grid size-11 shrink-0 place-items-center rounded-full text-xl transition-colors hover:bg-raise"
            >
              <CloseIcon />
            </button>
          </div>
          <p className="mt-2 text-mute">
            Have a project, an event or an idea? Send me an inquiry and I’ll reply by email.
          </p>
          <label className="mt-5 block">
            Your name
            <input
              ref={name}
              name="name"
              autoComplete="name"
              required
              pattern=".*\S.*"
              title="Your name"
              maxLength={commentLimits.name}
              className={field}
            />
          </label>
          <label className="mt-4 block">
            Your email
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              maxLength={commentLimits.email}
              className={field}
            />
          </label>
          {/* A trap for bots: visitors never see it or reach it. */}
          <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
          <label className="mt-4 block">
            Your message
            <textarea
              ref={message}
              name="message"
              required
              rows={5}
              maxLength={commentLimits.message}
              className={field}
            />
          </label>
          <button
            type="submit"
            aria-disabled={state === "sending"}
            className={`${pillButton} mt-5 w-full`}
          >
            {state === "sending" ? "Sending…" : "Send inquiry"}
          </button>
          <p role="status" className="mt-3 text-sm text-fg empty:hidden">
            {state === "sent" && "Sent! Thank you, I’ll reply to your email."}
            {state === "failed" && (
              <>
                That didn’t go through. Your message is still here:{" "}
                <a href={mailLink} className="text-fg underline underline-offset-4">
                  send it from your mail app
                </a>
                .
              </>
            )}
          </p>
          <div className="mt-2 text-sm text-mute">
            Or write to <CopyEmail />
          </div>
          <label className="mt-2 flex min-h-11 items-center gap-3 text-sm text-mute">
            <input
              ref={shortcut}
              type="checkbox"
              defaultChecked
              onChange={(event) => setShortcutEnabled(event.target.checked)}
              className="size-5 accent-blue"
            />
            Press C anywhere to open this
          </label>
        </form>
      </dialog>
    </CommentContext>
  );
}
