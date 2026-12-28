import {
  BoxIcon,
  NetworkIcon,
  TradeIcon,
  TrendIcon,
} from "@/components/chapters/competitions/icons";
import { PanelHeader } from "@/components/chapters/competitions/PanelHeader";
import { cn } from "@/lib/cn";
import { toneFill } from "@/lib/tone";

const features = [
  { name: "Smart inventory", tone: "sky", Icon: BoxIcon },
  { name: "Sales forecasting", tone: "lime", Icon: TrendIcon },
  { name: "Supply network mapping", tone: "pink", Icon: NetworkIcon },
  { name: "B2B raw material leads", tone: "tomato", Icon: TradeIcon },
] as const;

export function ProVisionPanel() {
  return (
    <div className="flex min-h-[720px] flex-col rounded-[2rem] bg-raise p-[1.2em]">
      <PanelHeader
        icon={<TrendIcon className="size-7" />}
        tone="pink"
        name="ProVision"
        tagline="AI-powered SaaS for MSMEs"
      />
      <ul className="mt-6 flex flex-1 flex-col gap-3.5">
        {features.map(({ name, tone, Icon }) => (
          <li
            key={name}
            className="flex flex-1 items-center gap-[1.3em] rounded-2xl bg-panel px-[1.3em] text-[1.15em]"
          >
            <span
              className={cn(
                "grid size-[3.2em] shrink-0 place-items-center rounded-2xl",
                toneFill[tone],
              )}
            >
              <Icon className="size-[2em]" />
            </span>
            {name}
          </li>
        ))}
      </ul>
    </div>
  );
}
