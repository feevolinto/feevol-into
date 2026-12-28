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
  isCommentShortcut,
  isShortcutEnabled,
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
  const message = useRef<HTMLTextAreaElement>(null);
  const shortcut = useRef<HTMLInputElement>(null);
  const [sent, setSent] = useState(false);

  const open = useCallback((prefill?: string) => {
    if (!dialog.current || !message.current || !shortcut.current) return;
    if (prefill !== undefined) message.current.value = prefill;
    shortcut.current.checked = isShortcutEnabled();
    setSent(false);
    if (!dialog.current.open) dialog.current.showModal();
    message.current.focus();
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (dialog.current?.open || !isCommentShortcut(event) || !isShortcutEnabled()) return;
      event.preventDefault(); // or the C would land in the message
      open();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    window.location.assign(
      buildCommentLink({ name: String(data.get("name")), message: String(data.get("message")) }),
    );
    setSent(true);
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
              Leave a comment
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
          <label className="mt-5 block">
            Your name <span className="text-mute">(optional)</span>
            <input name="name" autoComplete="name" maxLength={80} className={field} />
          </label>
          <label className="mt-4 block">
            Your message
            <textarea
              ref={message}
              name="message"
              required
              rows={5}
              maxLength={1500}
              className={field}
            />
          </label>
          <button type="submit" className={`${pillButton} mt-5 w-full`}>
            Send from your mail app
          </button>
          <p role="status" className="mt-3 text-sm text-mute">
            {sent
              ? "Your mail app should now have the message. Press send there."
              : "This opens an email with your message filled in."}
          </p>
          <div className="mt-2 text-sm text-mute">
            No mail app? Write to <CopyEmail />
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
