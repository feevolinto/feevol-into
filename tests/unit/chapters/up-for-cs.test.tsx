import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";

import { IdCard } from "@/components/chapters/up-for-cs/IdCard";
import { MAX_TILT, tiltTransform } from "@/components/chapters/up-for-cs/tilt";

let reducedMotion = false;

beforeEach(() => {
  reducedMotion = false;
  vi.stubGlobal("matchMedia", () => ({
    matches: reducedMotion,
    addEventListener() {},
    removeEventListener() {},
  }));
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 200, 280));
});

function renderCard() {
  render(<IdCard />);
  return screen.getByText("Student").parentElement!.parentElement!;
}

function movePointer(card: HTMLElement, pointerType: string) {
  fireEvent.pointerMove(card, { pointerType, clientX: 200, clientY: 0 });
}

test("a mouse tilts the card and leaving lays it flat", () => {
  const card = renderCard();
  movePointer(card, "mouse");
  expect(card.style.transform).toBe(tiltTransform(1, 0));
  fireEvent.pointerLeave(card.parentElement!);
  expect(card.style.transform).toBe("");
});

test("it stays flat on touch", () => {
  const card = renderCard();
  movePointer(card, "touch");
  expect(card.style.transform).toBe("");
});

test("it stays flat with reduced motion", () => {
  reducedMotion = true;
  const card = renderCard();
  movePointer(card, "mouse");
  expect(card.style.transform).toBe("");
});

function rotation(x: number, y: number) {
  const [, down, right, degrees] = tiltTransform(x, y).match(
    /rotate3d\((\S+), (\S+), 0, (\S+)deg\)/,
  )!;
  return { down: Number(down), right: Number(right), degrees: Number(degrees) };
}

test("the tilt never passes the limit, even in a corner", () => {
  expect(rotation(0, 0).degrees).toBe(MAX_TILT);
  expect(rotation(1, 0.5).degrees).toBe(MAX_TILT);
  expect(rotation(0.5, 0.5).degrees).toBe(0);
});

test("the side under the pointer is the one that lifts", () => {
  // Positive turns about x bring the bottom forward; positive turns about y bring the left forward.
  expect(rotation(1, 0)).toMatchObject({ down: -1, right: -1 });
  expect(rotation(0, 1)).toMatchObject({ down: 1, right: 1 });
});
