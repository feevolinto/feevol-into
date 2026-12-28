import { cn } from "@/lib/cn";

/** A drawn map of nowhere in particular: a sample position, then three sample places round it. */
export function SampleMap({ found }: { found: boolean }) {
  return (
    <svg
      viewBox="0 0 443 118"
      preserveAspectRatio="xMidYMid slice"
      className="size-full"
      aria-hidden
    >
      <g className="fill-none stroke-mute" strokeWidth={4}>
        <path d="M0 87C60 74 90 84 130 84 200 84 240 44 320 43c50-1 90 4 123 10" />
        <path d="M112-4C118 40 96 74 118 122M305-4C292 40 324 70 306 122" />
      </g>
      <circle cx="221" cy="65" r="27" className="fill-blue" />
      <circle cx="221" cy="65" r="10" className="fill-none stroke-white" strokeWidth={4} />
      <g className={cn("stroke-panel", found ? "transition-opacity" : "opacity-0")} strokeWidth={3}>
        <circle cx="118" cy="36" r="11" className="fill-lime" />
        <circle cx="296" cy="90" r="11" className="fill-pink" />
        <circle cx="368" cy="33" r="11" className="fill-tomato" />
      </g>
    </svg>
  );
}
