import { type OrTodo, isTodo, showTodos } from "@/lib/todo";

/** Shows a fact. If it is still missing, shows a dashed note, or nothing in production. */
export function Todo({ value }: { value: OrTodo }) {
  if (!isTodo(value)) return value;
  if (!showTodos()) return null;
  return (
    <span className="inline-block rounded-xl border border-dashed border-mute px-2 font-sans text-sm font-medium tracking-normal text-mute">
      Todo: {value.todo}
    </span>
  );
}
