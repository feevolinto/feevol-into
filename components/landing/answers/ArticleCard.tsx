import Image from "next/image";

import { MetaLine } from "@/components/landing/answers/MetaLine";
import type { Article } from "@/content/notes";
import { photos } from "@/content/photos";
import { cn } from "@/lib/cn";

/** The title is the link, stretched over the card. The large card stacks, the others sit in a row. */
export function ArticleCard({ article, large }: { article: Article; large?: boolean }) {
  const { src, width, height, alt } = photos[article.photo];
  return (
    <article
      data-feevol="hover"
      className={cn(
        "group relative transition-transform active:scale-97",
        !large && "grid grid-cols-[2fr_3fr] items-start gap-4 sm:gap-6 lg:grid-cols-[4fr_5fr]",
      )}
    >
      <Image
        src={src}
        width={width}
        height={height}
        alt={alt}
        sizes={large ? "(min-width: 1024px) 600px, 95vw" : "(min-width: 1024px) 270px, 40vw"}
        className={cn(
          "w-full object-cover light:ring-1 light:ring-dot",
          large ? "rounded-2xl" : "mt-1 aspect-[270/128] rounded-xl",
        )}
      />
      <div>
        <h2
          className={cn(
            "font-semibold tracking-[-0.01em]",
            large
              ? "mt-5 text-2xl lg:text-[2rem] lg:leading-[2.3rem]"
              : "text-base leading-snug sm:text-xl sm:leading-[1.3]",
          )}
        >
          <a
            href={article.href}
            target="_blank"
            rel="noopener"
            className="decoration-2 underline-offset-4 after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-3 focus-visible:after:outline-blue pointer-fine:group-hover:underline"
          >
            {article.title}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </h2>
        {article.summary && (
          <p className="mt-3 text-lg leading-snug text-mute lg:text-xl">{article.summary}</p>
        )}
        <MetaLine
          arrow
          items={[article.source, article.date, article.detail]}
          className={large ? "mt-3 lg:text-lg" : "mt-2 text-sm text-mute sm:text-base"}
        />
      </div>
    </article>
  );
}
