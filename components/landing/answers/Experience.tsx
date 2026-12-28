"use client";

import { useState } from "react";
import { flushSync } from "react-dom";

import { ExperienceGroup } from "@/components/landing/answers/ExperienceGroup";
import { ToolLoop } from "@/components/landing/answers/ToolLoop";
import { useShowEntry } from "@/components/landing/showEntry";
import {
  type ExperienceGroup as Group,
  defaultExperienceGroup,
  experience,
  experienceClosing,
} from "@/content/experience";
import { isShown } from "@/lib/todo";

/** An accordion drawn as a commit line: the open group branches off the trunk and merges back. */
export default function Experience() {
  const [openId, setOpenId] = useState<Group["id"] | null>(defaultExperienceGroup);
  const groups = experience.filter(({ entries }) => entries.some(({ title }) => isShown(title)));

  useShowEntry((entryId) => {
    const group = groups.find(({ entries }) => entries.some(({ id }) => id === entryId));
    if (group) setOpenId(group.id);
  });

  /** Closing a group higher up moves the page, so scroll by as much and the pressed heading stays put. */
  function toggle(id: Group["id"], heading: HTMLElement) {
    const before = heading.getBoundingClientRect().top;
    flushSync(() => setOpenId(id === openId ? null : id));
    const moved = heading.getBoundingClientRect().top - before;
    if (moved) window.scrollBy({ top: moved, behavior: "instant" });
  }

  return (
    <div className="mx-auto w-full max-w-[80.25rem] text-left [--branch:36px] [--heading:44px] [--inset:52px] [--row:4.5rem] [--trunk:12px] lg:[--branch:74px] lg:[--heading:111px] lg:[--inset:102px] lg:[--row:6rem] lg:[--trunk:22px]">
      <div className="relative">
        <span
          aria-hidden
          className="absolute inset-y-0 left-(--trunk) w-1 -translate-x-1/2 rounded-full bg-mute"
        />
        {groups.map((group) => (
          <ExperienceGroup
            key={group.id}
            group={group}
            open={group.id === openId}
            onToggle={(heading) => toggle(group.id, heading)}
          />
        ))}
      </div>
      <p className="mt-4 pl-(--heading) font-hand text-3xl lg:text-4xl">{experienceClosing}</p>
      <ToolLoop />
    </div>
  );
}
