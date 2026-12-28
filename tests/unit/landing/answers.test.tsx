import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import Experience from "@/components/landing/answers/Experience";
import Notes from "@/components/landing/answers/Notes";
import Speaking from "@/components/landing/answers/Speaking";
import { CommentProvider } from "@/components/ui/CommentDialog";
import { articles, paper } from "@/content/notes";
import { photos } from "@/content/photos";
import { tools, toolsLabel } from "@/content/tools";

beforeEach(() => {
  // jsdom has no Web Animations.
  Element.prototype.animate = vi.fn<typeof Element.prototype.animate>();
});

afterEach(() => vi.unstubAllEnvs());

/** jsdom does not load the stylesheet, so read the class that hides an inactive picture. */
function isActive(photo: keyof typeof photos) {
  const image = screen.getByAltText(photos[photo].alt);
  return image.closest(".invisible") === null;
}

describe("Experience", () => {
  const heading = (name: string) => screen.getByRole("button", { name });

  it("opens with Community, and opening another group closes it", async () => {
    render(<Experience />);
    expect(heading("Community")).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Innovation Cup Mindanao", { selector: "button *" })).toBeVisible();

    await userEvent.click(heading("Certifications"));
    expect(heading("Community")).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("button", { name: /Event Lead/ })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /AI Fluency/ })).toBeVisible();
  });

  it("closes the open group by keyboard and leaves nothing in it to tab to", async () => {
    render(<Experience />);
    heading("Community").focus();
    await userEvent.keyboard("{Enter}");
    expect(heading("Community")).toHaveAttribute("aria-expanded", "false");
    await userEvent.tab();
    expect(heading("Competitions")).toHaveFocus();
  });

  it("shows the picture of the chosen entry", async () => {
    render(<Experience />);
    expect(isActive("community-day")).toBe(true);
    await userEvent.click(screen.getByRole("button", { name: /Community Lead/ }));
    expect(isActive("core-team")).toBe(true);
    expect(isActive("community-day")).toBe(false);
  });

  it("turns a certification round to its certificate, and back", async () => {
    render(<Experience />);
    await userEvent.click(heading("Certifications"));
    const row = screen.getByRole("button", { name: /AI Fluency/ });
    await userEvent.click(row);
    const shown = () =>
      screen
        .getByAltText(photos["certificate-ai-fluency"].alt)
        .closest("[aria-hidden]")!
        .getAttribute("aria-hidden");
    expect(shown()).toBe("true");
    await userEvent.click(row);
    expect(shown()).toBe("false");
    await userEvent.click(screen.getByRole("button", { name: "Turn the card back" }));
    expect(shown()).toBe("true");
  });

  it("names each looping tool once for a screen reader", () => {
    render(<Experience />);
    const loop = within(screen.getByRole("region", { name: toolsLabel }));
    const named = loop.getAllByRole("listitem").map((item) => item.textContent);
    expect(named.toSorted()).toEqual(
      Object.values(tools)
        .map(({ name }) => name)
        .toSorted(),
    );
  });

  it("lists the groups in order, without placeholders in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_SHOW_TODOS", "");
    render(<Experience />);
    const groups = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(groups).toEqual(["Work", "Certifications", "Community", "Competitions", "Education"]);
    expect(screen.queryByText(/Todo:/)).not.toBeInTheDocument();
  });
});

describe("Speaking", () => {
  const setup = () => {
    render(
      <CommentProvider>
        <Speaking />
      </CommentProvider>,
    );
    return within(screen.getByRole("list"));
  };

  it("changes the photo when a talk is chosen by keyboard", async () => {
    const list = setup();
    expect(isActive("serverless-workshop")).toBe(true);

    list.getByRole("button", { name: /Mind the Gap/ }).focus();
    await userEvent.keyboard("{Enter}");
    expect(list.getByRole("button", { pressed: true })).toHaveTextContent("Mind the Gap");
    expect(isActive("mind-the-gap")).toBe(true);
    expect(isActive("serverless-workshop")).toBe(false);
  });

  it("offers the three other talks as small photos", async () => {
    const list = setup();
    await userEvent.click(screen.getByRole("button", { name: "Show Panel Discussion" }));
    expect(list.getByRole("button", { pressed: true })).toHaveTextContent("Panel Discussion");
    expect(screen.queryByRole("button", { name: "Show Panel Discussion" })).toBeNull();
    expect(screen.getAllByRole("button", { name: /^Show / })).toHaveLength(3);
  });

  it("opens the comment dialog from the invitation", async () => {
    setup();
    await userEvent.click(screen.getByRole("button", { name: "Invite me to speak" }));
    expect(screen.getByRole("dialog", { name: "Let’s work together" })).toBeVisible();
  });
});

describe("Notes", () => {
  it("links every article and the paper to its page", () => {
    render(<Notes />);
    const hrefs = screen.getAllByRole("link").map((link) => link.getAttribute("href"));
    expect(hrefs).toEqual([...articles.map(({ href }) => href), paper.href]);
  });
});
