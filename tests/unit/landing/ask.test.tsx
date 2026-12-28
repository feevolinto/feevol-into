import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { Ask } from "@/components/landing/ask/Ask";
import { matchTab } from "@/components/landing/ask/matchTab";
import { readTab, tabs, withTab } from "@/components/landing/ask/tabs";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(window.location.search),
}));

function open(address: string) {
  window.history.replaceState(null, "", address);
  render(
    <Ask
      answers={{
        projects: "Projects answer",
        experience: "Experience answer",
        community: "Community answer",
        speaking: "Speaking answer",
        notes: "Notes answer",
      }}
    />,
  );
}

const selected = () => screen.getByRole("tab", { selected: true });
const question = () => screen.getByLabelText("Your question");

afterEach(() => {
  vi.useRealTimers();
});

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({
    matches: true, // Reduced motion, so the question is not typed out.
    addEventListener() {},
    removeEventListener() {},
  }));
});

test("opens on Projects, with the other answers hidden", () => {
  open("/");
  expect(selected()).toHaveTextContent("Projects");
  expect(question()).toHaveValue("Show me what Feevol has built");
  expect(screen.getByText("Projects answer")).not.toHaveClass("hidden");
  expect(screen.getByText("Notes answer")).toHaveClass("hidden");
});

test("the address picks the tab and its question", () => {
  open("/?tab=notes");
  expect(selected()).toHaveTextContent("Notes");
  expect(question()).toHaveValue("What has Feevol written?");
  expect(screen.getByText("Projects answer")).toHaveClass("hidden");
});

test("choosing a tab asks its question and puts it in the address", async () => {
  open("/");
  await userEvent.click(screen.getByRole("tab", { name: "Speaking" }));
  expect(question()).toHaveValue("Where has Feevol spoken?");
  expect(screen.getByText("Speaking answer")).not.toHaveClass("hidden");
  expect(window.location.search).toBe("?tab=speaking");
  await userEvent.click(screen.getByRole("tab", { name: "Projects" }));
  expect(window.location.search).toBe("");
});

test("a chosen tab thinks, then writes its answer; reaching into it finishes it", () => {
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
  Element.prototype.scrollIntoView = vi.fn();
  Element.prototype.checkVisibility = () => true;
  Range.prototype.getBoundingClientRect = () => ({ height: 0 }) as DOMRect;
  open("/");
  const answer = screen.getByText("Notes answer");
  fireEvent.click(screen.getByRole("tab", { name: "Notes" }), { detail: 1 });
  const button = () => screen.getByRole("button", { name: /Ask|answer/ });
  expect(button()).toHaveAccessibleName("Show the whole answer");
  expect(answer).toHaveClass("opacity-0");
  act(() => vi.advanceTimersByTime(1000));
  expect(button()).toHaveAccessibleName("Show the whole answer");
  expect(answer).not.toHaveClass("opacity-0");
  fireEvent.pointerDown(answer);
  expect(button()).toHaveAccessibleName("Ask");

  // So does pressing the send button.
  fireEvent.click(screen.getByRole("tab", { name: "Projects" }), { detail: 1 });
  expect(screen.getByText("Projects answer")).toHaveClass("opacity-0");
  fireEvent.click(button());
  expect(button()).toHaveAccessibleName("Ask");
  expect(screen.getByText("Projects answer")).not.toHaveClass("opacity-0");

  // The arrow keys do not wait.
  fireEvent.keyDown(selected(), { key: "ArrowRight" });
  expect(button()).toHaveAccessibleName("Ask");
  expect(screen.getByText("Experience answer")).not.toHaveClass("opacity-0");
});

test("arrow keys, Home and End move between tabs, and only the chosen one is a tab stop", () => {
  open("/");
  const press = (key: string) => fireEvent.keyDown(selected(), { key });
  press("ArrowLeft");
  expect(selected()).toHaveTextContent("Notes");
  expect(selected()).toHaveFocus();
  press("ArrowRight");
  expect(selected()).toHaveTextContent("Projects");
  press("End");
  expect(selected()).toHaveTextContent("Notes");
  press("Home");
  expect(selected()).toHaveTextContent("Projects");
  expect(screen.getAllByRole("tab").filter((tab) => tab.tabIndex === 0)).toEqual([selected()]);
});

test("a typed question opens its answer and stays in the box", async () => {
  open("/");
  await userEvent.clear(question());
  await userEvent.type(question(), "any blog posts?{Enter}");
  expect(selected()).toHaveTextContent("Notes");
  expect(question()).toHaveValue("any blog posts?");
});

test("says so when nothing matches, until the next choice", async () => {
  open("/?tab=community");
  await userEvent.clear(question());
  await userEvent.type(question(), "favourite pizza{Enter}");
  expect(screen.getByRole("status")).toHaveTextContent("I don’t have an answer for that.");
  expect(selected()).toHaveTextContent("Community");
  await userEvent.click(screen.getByRole("tab", { name: "Notes" }));
  expect(screen.getByRole("status")).toBeEmptyDOMElement();
});

test.each(tabs.map(({ id, question }) => [question, id]))("%s → %s", (question, id) => {
  expect(matchTab(question)).toBe(id);
});

test.each([
  ["what workshops has he given", "speaking"],
  ["Where does he WORK?", "experience"],
  ["hackathons", "experience"],
  ["tell me about frizko", "projects"],
  ["what did you make", "projects"],
  ["student builder group", "community"],
  ["", null],
  ["homework?", null],
  ["¿¡!", null],
])("matches %j to %s", (question, id) => {
  expect(matchTab(question)).toBe(id);
});

test("addresses: an unknown tab is Projects, and other parts survive", () => {
  expect(readTab("?tab=nope")).toBe("projects");
  expect(readTab("?tab=")).toBe("projects");
  expect(withTab("https://x.dev/?ref=a#top", "notes")).toBe("https://x.dev/?ref=a&tab=notes#top");
  expect(withTab("https://x.dev/?ref=a&tab=notes", "projects")).toBe("https://x.dev/?ref=a");
});
