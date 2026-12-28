import { ToolLogo } from "@/components/landing/answers/ToolLogo";
import styles from "@/components/landing/answers/toolLoop.module.css";
import { type ToolId, getTool, toolRows, toolsLabel } from "@/content/tools";

function Tools({ ids, copy }: { ids: readonly ToolId[]; copy?: boolean }) {
  return (
    <ul aria-hidden={copy} className={copy ? styles.copy : styles.list}>
      {ids.map((id) => {
        const { name, logo } = getTool(id);
        return (
          <li key={id} className="flex items-center gap-3">
            <ToolLogo id={id} />
            <span className={logo === "wordmark" ? "sr-only" : undefined}>{name}</span>
          </li>
        );
      })}
    </ul>
  );
}

/** Rows of tools that loop past each other. A copy of each row follows it, so the loop has no seam. */
export function ToolLoop() {
  return (
    <section aria-labelledby="tools-label" className="mt-14 lg:mt-20">
      <p id="tools-label" className="pl-(--heading) font-hand text-2xl text-mute lg:text-3xl">
        {toolsLabel}
      </p>
      <div className={styles.loop}>
        {toolRows.map((ids) => (
          <div
            key={ids[0]}
            className={styles.row}
            // By length, so the rows keep about the same pace.
            style={{ animationDuration: `${ids.length * 5}s` }}
          >
            <Tools ids={ids} />
            <Tools ids={ids} copy />
          </div>
        ))}
      </div>
    </section>
  );
}
