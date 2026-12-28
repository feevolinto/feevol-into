import { CardFan } from "@/components/landing/community/CardFan";
import { community } from "@/content/community";

export default function Community() {
  return (
    <div className="mx-auto w-full max-w-[80.25rem]">
      <p className="text-center text-[clamp(2.75rem,7vw,5.75rem)] leading-none font-bold tracking-tighter">
        {community.members}
      </p>
      <p className="mt-3 mb-10 text-center text-lg text-balance text-mute lg:text-[1.375rem]">
        {community.group}
      </p>
      <CardFan
        cards={community.cards}
        start={community.front}
        invite={community.invite}
        headline={community.headline}
      />
    </div>
  );
}
