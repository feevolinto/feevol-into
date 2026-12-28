import { site } from "@/content/site";

export function Landing() {
  return (
    <main id="content" tabIndex={-1} className="px-4 py-16 text-center">
      <h1 className="text-5xl tracking-tighter sm:text-7xl">{site.tagline}</h1>
      <p className="mt-6 text-xl">{site.intro}</p>
    </main>
  );
}
