import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import WhereItStarted from "@/components/chapters/WhereItStarted";
import { nightAt } from "@/components/chapters/where-it-started/night";

const stage = "Feevol on stage beside a large screen showing a product called AuAIR";

test("the slider reads as a time of night and the laptop follows it", () => {
  render(<WhereItStarted layout="stacked" built />);
  const slider = screen.getByRole("slider", { name: "drag the night" });

  expect(slider).toHaveAttribute("aria-valuetext", "sunrise");
  expect(screen.getByRole("img", { name: stage })).toBeInTheDocument();

  fireEvent.change(slider, { target: { value: "50" } });
  expect(slider).toHaveAttribute("aria-valuetext", "midnight");
  expect(screen.queryByRole("img", { name: stage })).not.toBeInTheDocument();

  fireEvent.change(slider, { target: { value: "0" } });
  expect(slider).toHaveAttribute("aria-valuetext", "sunset");
  expect(screen.queryByRole("img", { name: stage })).not.toBeInTheDocument();
  expect(screen.getByText(/hours of sleep/).parentElement).toHaveTextContent("0 hours of sleep");
});

test.each([
  [0, { phase: "sunset", dark: 0, sun: 1, moon: 0, idea: 1, stage: 0 }],
  [50, { phase: "midnight", dark: 1, sun: 0, moon: 1, idea: 0, stage: 0 }],
  [100, { phase: "sunrise", dark: 0, sun: 1, moon: 0, idea: 0, stage: 1 }],
])("at %i the scene is complete, with nothing half faded", (value, expected) => {
  expect(nightAt(value)).toMatchObject(expected);
});

test("the code is written by midnight, top line first", () => {
  expect(nightAt(30).code.every((line) => line === 0)).toBe(true);
  expect(nightAt(50).code.every((line) => line === 1)).toBe(true);
  const typing = nightAt(40).code;
  expect(typing).toEqual([...typing].sort((a, b) => b - a));
});

test("the sun is out of sight when it changes sides", () => {
  expect(nightAt(50).morning).toBe(false);
  expect(nightAt(51).morning).toBe(true);
  expect(nightAt(51).sun).toBe(0);
});
