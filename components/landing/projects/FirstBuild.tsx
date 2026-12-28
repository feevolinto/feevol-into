import { AgentCursor } from "@/components/ui/AgentCursor";

const outline = "absolute border-2 border-dashed border-mute";

/*
 * What the agents leave behind them on the first answer: outlines, then a title typed letter by
 * letter. Hidden unless the first-paint script asked for a build; useFirstBuild animates the parts.
 */

/** Goes over the centred card. */
export function BuildStage() {
  return (
    <div data-build aria-hidden className="absolute inset-0 hidden">
      <div data-part="outline" className="absolute inset-0">
        <span className={`${outline} inset-0 rounded-2xl`} />
        <span className={`${outline} inset-y-0 right-full mr-3 w-full rounded-2xl sm:mr-5`} />
        <span className={`${outline} inset-y-0 left-full ml-3 w-full rounded-2xl sm:ml-5`} />
      </div>
      <AgentCursor
        role="designer"
        label="Designer: placing it"
        data-part="designer"
        className="absolute top-[87%] left-[35%] text-sm opacity-0 lg:left-[80%] lg:text-base xl:left-[94.5%] xl:text-xl"
      />
    </div>
  );
}

/** Goes over the caption. */
export function BuildCaption({ name }: { name: string }) {
  return (
    <div
      data-build
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-15 hidden sm:top-0"
    >
      <p className="text-3xl leading-tight font-semibold tracking-[-0.04em] sm:text-[2rem]">
        {[...name].map((letter, index) => (
          <span key={index} data-part="letter" className="opacity-0">
            {letter}
          </span>
        ))}
      </p>
      <span
        data-part="outline"
        className={`${outline} top-[calc(100%+0.75rem)] left-0 h-6 w-2/3 rounded-lg`}
      />
      <AgentCursor
        role="community"
        label="Community Builder: writing"
        data-part="writer"
        className="absolute top-3/4 left-24 text-sm opacity-0 xl:text-xl"
      />
    </div>
  );
}
