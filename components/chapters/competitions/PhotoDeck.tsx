import { type CompetitionId, competitions } from "@/components/chapters/competitions/data";
import { HandNote } from "@/components/chapters/competitions/HandNote";
import { PhotoPrint } from "@/components/ui/PhotoPrint";
import { cn } from "@/lib/cn";

/** Front, right, bottom. Units are hundredths of the deck's width, so the stack scales with it. */
const slots = [
  "z-3 translate-x-[0.8cqw] rotate-2",
  "z-2 translate-x-[33.5cqw] translate-y-[30.5cqw] scale-81 -rotate-5",
  "z-1 translate-x-[2.5cqw] translate-y-[40.2cqw] scale-78 rotate-5",
];

type PhotoDeckProps = { chosen: CompetitionId; onChoose: (id: CompetitionId) => void };

/** Three stacked photos. The chosen one comes to the front and the others move round behind it. */
export function PhotoDeck({ chosen, onChoose }: PhotoDeckProps) {
  const first = competitions.findIndex(({ id }) => id === chosen);
  return (
    <div role="group" aria-label="Choose a competition" className="@container">
      <div className="relative aspect-[525/439]">
        {competitions.map(({ id, photo, label }, index) => {
          const slot = (index - first + competitions.length) % competitions.length;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={id === chosen}
              onClick={() => onChoose(id)}
              className={cn(
                "group absolute top-0 left-0 w-[73.7cqw] origin-top-left rounded-xl transition-[translate,rotate,scale] duration-300 ease-move focus-visible:z-4",
                slots[slot],
              )}
            >
              <span className="sr-only">{label}: </span>
              <span className="block transition-transform group-active:scale-97 pointer-fine:group-hover:not-group-aria-pressed:-translate-y-2">
                <PhotoPrint photo={photo} sizes="390px" />
              </span>
            </button>
          );
        })}
        <HandNote className="absolute top-[66.9cqw] right-0 z-3 text-[6.5cqw]">
          click a photo
        </HandNote>
      </div>
    </div>
  );
}
