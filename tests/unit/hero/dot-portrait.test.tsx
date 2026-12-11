import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { HeroDotPortrait } from "@/components/sections/HeroDotPortrait";
import { PhotoSlot, type PhotoSlotProps } from "@/components/ui/PhotoSlot";
import { site } from "@/content/site";
import { type DotPortraitState, dotPortraitState } from "@/scripts/dotify-portrait";

vi.mock("@/lib/photo-files", () => ({
  listPhotoFiles: vi.fn(() => []),
  photoBlurDataURL: vi.fn(async () => undefined),
}));
vi.mock("@/scripts/dotify-portrait", async (original) => ({
  ...(await original<typeof import("@/scripts/dotify-portrait")>()),
  dotPortraitState: vi.fn(() => ({ state: "none" })),
}));

const stateIs = (state: DotPortraitState) => vi.mocked(dotPortraitState).mockReturnValue(state);
const READY: DotPortraitState = {
  state: "ready",
  src: "/dots/IMG-01.svg",
  width: 960,
  height: 1200,
};

/** Renders the portrait the way the server does: async components are awaited. */
async function renderPortrait(className?: string): Promise<HTMLElement> {
  let element = await HeroDotPortrait({ className });
  if (element.type === PhotoSlot)
    element = (await PhotoSlot(element.props as PhotoSlotProps)) ?? element;
  const { container } = render(element);
  return container.firstElementChild as HTMLElement;
}

/** The classes that size the box, with the ones that only colour it removed. */
const sizing = (box: HTMLElement) =>
  [...box.classList].filter((name) => !/^(bg-|flex$|items-|justify-|p-)/.test(name)).sort();

afterEach(() => {
  vi.mocked(dotPortraitState).mockReturnValue({ state: "none" });
});

describe("HeroDotPortrait", () => {
  it("shows the IMG-01 placeholder at 4:5 until the photo exists", async () => {
    const box = await renderPortrait();
    expect(box).toHaveAttribute("data-photo-slot", "IMG-01");
    expect(box).toHaveAttribute("data-state", "placeholder");
    expect(box.style.aspectRatio).toBe("4 / 5");
    expect(screen.getByText("IMG-01 · Hero portrait · 4:5")).toBeInTheDocument();
    expect(box.querySelector("img, canvas")).toBeNull();
  });

  it("shows the dotted SVG, with the alt text from content, once it exists", async () => {
    stateIs(READY);
    const box = await renderPortrait();
    expect(box).toHaveAttribute("data-state", "dots");
    expect(box).toHaveClass("bg-board");
    const image = screen.getByAltText(site.hero.portrait.alt);
    expect(image).toHaveAttribute("src", "/dots/IMG-01.svg");
    expect(image).not.toHaveAttribute("srcset");
    expect(box.querySelector("canvas")).toBeNull();
  });

  it("keeps the same box with and without the photo, so nothing shifts", async () => {
    const placeholder = await renderPortrait("rounded-card");
    stateIs(READY);
    const dots = await renderPortrait("rounded-card");
    expect(dots.tagName).toBe(placeholder.tagName);
    expect(dots.style.aspectRatio).toBe(placeholder.style.aspectRatio);
    expect(sizing(dots)).toEqual(sizing(placeholder));
    expect(sizing(dots)).toEqual(["overflow-hidden", "relative", "rounded-card", "w-full"]);
  });

  it("fails loudly when the photo has no matching SVG", async () => {
    stateIs({ state: "stale", photo: "IMG-01.jpg", problem: "public/dots has no SVG for it" });
    await expect(HeroDotPortrait({})).rejects.toThrow(/node scripts\/dotify-portrait\.ts/);
  });
});
