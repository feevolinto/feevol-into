import { AgentCursor } from "@/components/ui/AgentCursor";
import { PhotoPrint } from "@/components/ui/PhotoPrint";
import { community } from "@/content/community";
import { cn } from "@/lib/cn";

/** Where each photo sits on wide screens: left column top to bottom, then the right column. */
const spots = [
  { place: "lg:col-start-1 lg:row-start-1", rotation: -2.5 },
  { place: "lg:col-start-1 lg:row-start-2 lg:justify-self-end", rotation: 2 },
  { place: "lg:col-start-1 lg:row-start-3", rotation: -2 },
  { place: "lg:col-start-3 lg:row-start-1 lg:justify-self-center", rotation: 2.5 },
  { place: "lg:col-start-3 lg:row-start-2", rotation: -2 },
  { place: "lg:col-start-3 lg:row-start-3 lg:justify-self-end", rotation: 2 },
];

export default function Community() {
  const cursors = community.cursors.map((cursor) => (
    <AgentCursor
      key={cursor.label}
      {...cursor}
      className={cursor.role === "engineer" ? "mt-5" : undefined}
    />
  ));

  return (
    <div className="mx-auto grid w-full max-w-[80.25rem] gap-10 text-left lg:grid-cols-[minmax(0,1fr)_minmax(0,1.55fr)_minmax(0,1fr)] lg:gap-x-8 lg:gap-y-6">
      <div className="mx-auto w-full max-w-lg self-center text-center text-sm sm:text-base lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:max-w-none">
        <div className="flex items-start justify-between px-[8%] lg:pr-0">
          {cursors.slice(0, 2)}
        </div>
        <p className="mt-4 font-bold tracking-tighter">
          <span className="block text-[clamp(7rem,12.4vw,11.25rem)] leading-[0.95]">
            {community.memberCount}
          </span>{" "}
          <span className="mt-2 block text-4xl tracking-tight lg:text-[2.75rem]">
            {community.memberLabel}
          </span>
        </p>
        <p className="mt-3 text-lg text-balance text-mute lg:text-[1.375rem]">{community.group}</p>
        <h2 className="mt-4 text-xl font-semibold tracking-[-0.01em] lg:text-[1.625rem]">
          {community.headline}
        </h2>
        <div className="mt-8 flex items-start justify-between px-[4%]">{cursors.slice(2)}</div>
        <p className="-rotate-3 pl-[12%] font-hand text-4xl lg:text-5xl">{community.invite}</p>
      </div>

      <ul className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-6 lg:contents">
        {community.photos.map(({ photo, caption }, index) => (
          <li key={photo} className={cn("lg:w-[92%]", spots[index]?.place)}>
            <PhotoPrint
              photo={photo}
              caption={caption}
              rotation={spots[index]?.rotation}
              sizes="(min-width: 1024px) 320px, 50vw"
              className="text-[0.9rem] max-lg:rotate-none sm:text-lg lg:text-xl"
              imageClassName="max-lg:aspect-[3/2]"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
