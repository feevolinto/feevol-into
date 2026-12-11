import { site } from "@/content/site";
import { getMoreProjects } from "@/lib/content";
import { copy, isTodo, todoKind } from "@/lib/content/todo";

/**
 * The compact "More projects" list under the Flight Log grid (FI-035): one line per
 * project from `content/more-projects.ts`, the name linking to its repo.
 *
 * A description that is still a gap or a draft follows the one rule for unconfirmed copy:
 * left out in production, shown where gaps show. The project and its repo link stay.
 */
export function FlightLogMoreProjects() {
  const projects = getMoreProjects();
  if (projects.length === 0) return null;

  const headingId = "more-projects-heading";

  return (
    <div className="mt-16">
      <h3 id={headingId}>{site.flightLog.moreProjectsHeading}</h3>
      <ul aria-labelledby={headingId} className="mt-4 list-none border-t border-border p-0">
        {projects.map((project) => {
          const description = copy(project.description);
          return (
            <li
              key={project.name}
              data-more-project={project.name}
              className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b border-border py-3"
            >
              {isTodo(project.repo) ? (
                <span className="font-semibold">{project.name}</span>
              ) : (
                <a href={project.repo} className="font-semibold">
                  {project.name}
                </a>
              )}
              {description === null ? null : (
                <span data-todo={todoKind(project.description)} className="text-ink-muted">
                  {description}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
