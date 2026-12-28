import { chapterComponents } from "@/components/chapters";
import { Folder } from "@/components/ui/Folder";
import { chapters } from "@/content/chapters";

export function AboutCanvas() {
  return (
    <main id="content" tabIndex={-1} className="mx-auto max-w-5xl px-4 py-16">
      <h1 className="text-center font-hand text-7xl">hi, I’m Feevol!</h1>
      <nav
        aria-label="Chapters"
        className="mt-24 grid grid-cols-2 gap-x-20 gap-y-24 sm:grid-cols-3"
      >
        {chapters.map(
          ({ id, slug, tone, folder }) =>
            folder && (
              <Folder
                key={id}
                label={folder.label}
                photos={folder.photos}
                tone={tone}
                href={`#${slug}`}
                className="mx-auto w-full max-w-48"
              />
            ),
        )}
      </nav>
      {chapters.map(({ id, slug }) => {
        const Chapter = chapterComponents[id];
        return (
          <section key={id} id={slug} aria-labelledby={`${slug}-heading`} className="py-20">
            <Chapter layout="stacked" built />
          </section>
        );
      })}
    </main>
  );
}
