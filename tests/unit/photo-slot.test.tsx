import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { PhotoSlot } from "@/components/ui/PhotoSlot";
import { listPhotoFiles } from "@/lib/photo-files";
import { checkPhotos, findPhotoFile, PHOTO_IDS, photoIdFromFile, PHOTOS } from "@/lib/photos";

vi.mock("@/lib/photo-files", () => ({
  listPhotoFiles: vi.fn(() => []),
  photoBlurDataURL: vi.fn(async () => "data:image/webp;base64,AAAA"),
}));

const filesAre = (...names: string[]) => vi.mocked(listPhotoFiles).mockReturnValue(names);

afterEach(() => {
  vi.unstubAllEnvs();
  vi.mocked(listPhotoFiles).mockReturnValue([]);
});

describe("photo table", () => {
  it("lists IMG-01 to IMG-29", () => {
    const expected = Array.from({ length: 29 }, (_, i) => `IMG-${String(i + 1).padStart(2, "0")}`);
    expect(PHOTO_IDS).toEqual(expected);
  });

  it("marks exactly the spec's required photos as required", () => {
    const required = PHOTO_IDS.filter((id) => PHOTOS[id].required);
    expect(required).toEqual([
      "IMG-01",
      "IMG-02",
      "IMG-03",
      "IMG-04",
      "IMG-05",
      "IMG-06",
      "IMG-22",
      "IMG-23",
      "IMG-24",
    ]);
  });

  it("carries the spec's ratios", () => {
    expect(PHOTOS["IMG-01"].ratio).toBe("4/5");
    expect(PHOTOS["IMG-02"].ratio).toBe("16/10");
    expect(PHOTOS["IMG-17"].ratio).toBe("4/3");
    expect(PHOTOS["IMG-22"].ratio).toBe("3/2");
    expect(PHOTOS["IMG-25"].ratio).toBe("4/3");
    expect(PHOTOS["IMG-28"].ratio).toBe("3/2");
  });

  it("matches files to slots by ID and image type only", () => {
    expect(photoIdFromFile("IMG-01.jpg")).toBe("IMG-01");
    expect(photoIdFromFile("IMG-07.WEBP")).toBe("IMG-07");
    expect(photoIdFromFile("IMG-30.jpg")).toBeNull();
    expect(photoIdFromFile("IMG-01.txt")).toBeNull();
    expect(photoIdFromFile("IMG-01-old.jpg")).toBeNull();
    expect(findPhotoFile("IMG-02", [".gitkeep", "IMG-02.png"])).toBe("IMG-02.png");
  });
});

describe("checkPhotos", () => {
  it("reports every slot as missing when the folder is empty", () => {
    const report = checkPhotos([".gitkeep"]);
    expect(report.found).toEqual([]);
    expect(report.missingRequired).toHaveLength(9);
    expect(report.missingOptional).toHaveLength(20);
    expect(report.unknownFiles).toEqual([]);
  });

  it("counts present photos and flags files that fill no slot", () => {
    const report = checkPhotos(["IMG-01.jpg", "IMG-07.avif", "portrait.jpg"]);
    expect(report.found).toEqual(["IMG-01", "IMG-07"]);
    expect(report.missingRequired).not.toContain("IMG-01");
    expect(report.missingOptional).not.toContain("IMG-07");
    expect(report.unknownFiles).toEqual(["portrait.jpg"]);
  });
});

describe("PhotoSlot", () => {
  it("renders a labelled placeholder at the slot's ratio when there is no file", async () => {
    const { container } = render(
      await PhotoSlot({ id: "IMG-01", ratio: "4/5", label: "Hero portrait" }),
    );
    expect(screen.getByText("IMG-01 · Hero portrait · 4:5")).toBeInTheDocument();
    const box = container.firstElementChild as HTMLElement;
    expect(box).toHaveAttribute("data-state", "placeholder");
    expect(box.style.aspectRatio).toBe("4 / 5");
    expect(container.querySelector("img")).toBeNull();
  });

  it("takes the ratio from the table when none is given", async () => {
    const { container } = render(await PhotoSlot({ id: "IMG-22", label: "Community day" }));
    expect((container.firstElementChild as HTMLElement).style.aspectRatio).toBe("3 / 2");
    expect(screen.getByText("IMG-22 · Community day · 3:2")).toBeInTheDocument();
  });

  it("renders the photo in a box of the same ratio once the file exists", async () => {
    filesAre("IMG-01.jpg");
    const { container } = render(
      await PhotoSlot({
        id: "IMG-01",
        ratio: "4/5",
        label: "Hero portrait",
        alt: "Feevol, smiling",
      }),
    );
    const box = container.firstElementChild as HTMLElement;
    expect(box).toHaveAttribute("data-state", "photo");
    expect(box.style.aspectRatio).toBe("4 / 5");
    const image = screen.getByAltText("Feevol, smiling");
    expect(image.getAttribute("src") ?? "").toContain("IMG-01.jpg");
    expect(image).toHaveAttribute("sizes");
  });

  it("falls back to the label for alt text", async () => {
    filesAre("IMG-02.png");
    render(await PhotoSlot({ id: "IMG-02", label: "Frizko cover" }));
    expect(screen.getByAltText("Frizko cover")).toBeInTheDocument();
  });

  it("hides an empty optional slot in production only", async () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(await PhotoSlot({ id: "IMG-07", label: "Gallery" })).toBeNull();
    expect(await PhotoSlot({ id: "IMG-01", label: "Hero portrait" })).not.toBeNull();
    expect(await PhotoSlot({ id: "IMG-01", label: "Hero portrait", optional: true })).toBeNull();
    vi.stubEnv("NEXT_PUBLIC_VERCEL_ENV", "preview");
    expect(await PhotoSlot({ id: "IMG-07", label: "Gallery" })).not.toBeNull();
    vi.stubEnv("NEXT_PUBLIC_VERCEL_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_SHOW_TODOS", "1");
    expect(await PhotoSlot({ id: "IMG-07", label: "Gallery" })).not.toBeNull();
  });

  it("shows an optional slot's photo in production when the file exists", async () => {
    vi.stubEnv("NODE_ENV", "production");
    filesAre("IMG-07.webp");
    expect(await PhotoSlot({ id: "IMG-07", label: "Gallery" })).not.toBeNull();
  });
});
