/** A fact only Feevol can supply. Never replace one with a guess. */
export type TodoNote = { todo: string };

/** A fact, or a note saying what is missing. */
export type OrTodo<T = string> = T | TodoNote;

export function isTodo(value: unknown): value is TodoNote {
  return typeof value === "object" && value !== null && "todo" in value;
}

/** Placeholders show in development and previews, never in a production build. */
export function showTodos(): boolean {
  return process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_SHOW_TODOS === "1";
}

/** False when <Todo> would render nothing, so the wrapper round it can be left out too. */
export function isShown(value: OrTodo<unknown>): boolean {
  return !isTodo(value) || showTodos();
}
