import { ArticleCard } from "@/components/landing/answers/ArticleCard";
import { MetaLine } from "@/components/landing/answers/MetaLine";
import { AgentCursor } from "@/components/ui/AgentCursor";
import { Pill, pillButton } from "@/components/ui/Pill";
import { ArrowUpRightIcon } from "@/components/ui/icons";
import { articles, paper } from "@/content/notes";
import { cn } from "@/lib/cn";

export default function Notes() {
  const [first, ...others] = articles;
  return (
    <div className="mx-auto w-full max-w-[80.25rem] text-left">
      <div className="grid gap-10 lg:grid-cols-[600fr_634fr] lg:gap-12">
        {first && <ArticleCard article={first} large />}
        <div className="space-y-8 lg:space-y-12">
          {others.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      </div>

      <AgentCursor
        role="solutions"
        label="Solutions Builder: picking favorites"
        className="mt-6 mb-1 flex text-sm sm:text-lg lg:mt-0 lg:ml-[27%]"
      />
      <section
        data-feevol
        aria-labelledby="paper-title"
        className="flex flex-col items-start gap-6 rounded-3xl bg-raise p-5 sm:p-8 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="max-w-4xl">
          <Pill tone="pink">{paper.label}</Pill>
          <h2
            id="paper-title"
            className="mt-3 text-xl font-semibold tracking-[-0.01em] lg:text-2xl lg:leading-[1.8rem]"
          >
            {paper.title}
          </h2>
          <MetaLine items={[paper.role, paper.venue]} className="mt-2 text-mute" />
        </div>
        <a
          href={paper.href}
          target="_blank"
          rel="noopener"
          className={cn(pillButton, "shrink-0 text-lg")}
        >
          {paper.action}
          <ArrowUpRightIcon />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </section>
    </div>
  );
}
