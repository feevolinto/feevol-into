import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Badge, PROJECT_STATUSES } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, cardLinkClassName } from "@/components/ui/Card";
import { SectionHeader } from "@/components/ui/SectionHeader";

describe("Button", () => {
  it("renders a button of type button by default and handles clicks", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Go</Button>);
    const button = screen.getByRole("button", { name: "Go" });
    expect(button).toHaveAttribute("type", "button");
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("works by keyboard", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Go</Button>);
    await userEvent.tab();
    expect(screen.getByRole("button")).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it.each(["#work", "mailto:someone@example.com", "https://example.com", "/work/frizko"])(
    "renders a link for href %s",
    (href) => {
      render(<Button href={href}>Open</Button>);
      expect(screen.getByRole("link", { name: "Open" })).toHaveAttribute("href", href);
      expect(screen.queryByRole("button")).toBeNull();
    },
  );

  it("gives each variant its own fill and the control radius", () => {
    render(
      <>
        <Button>primary</Button>
        <Button variant="secondary">secondary</Button>
        <Button variant="ghost">ghost</Button>
      </>,
    );
    expect(screen.getByText("primary")).toHaveClass("bg-brand", "text-on-brand", "rounded-control");
    expect(screen.getByText("secondary")).toHaveClass("bg-surface", "border-brand", "text-brand");
    expect(screen.getByText("ghost")).toHaveClass("bg-transparent", "text-brand");
  });

  it("never removes the focus outline", () => {
    render(<Button>Go</Button>);
    expect(screen.getByRole("button").className).not.toMatch(/outline-none|outline-0/);
  });

  it("can be disabled", () => {
    render(<Button disabled>Go</Button>);
    expect(screen.getByRole("button")).toBeDisabled();
  });
});

describe("Badge", () => {
  it("renders a stack chip from its children", () => {
    render(<Badge>React</Badge>);
    expect(screen.getByText("React")).toHaveClass("rounded-pill", "label-mono", "bg-surface-muted");
  });

  it.each(PROJECT_STATUSES)("renders the %s status with its own text", (status) => {
    render(<Badge status={status} />);
    expect(screen.getByText(status)).toHaveAttribute("data-status", status);
  });

  it("styles each status differently", () => {
    const classes = PROJECT_STATUSES.map((status) => {
      const { container } = render(<Badge status={status} />);
      return container.firstElementChild?.className;
    });
    expect(new Set(classes).size).toBe(PROJECT_STATUSES.length);
  });
});

describe("SectionHeader", () => {
  it("renders the aviation label, the plain label and an h2", () => {
    render(<SectionHeader eyebrow="FLIGHT LOG" label="Work" title="Selected work" />);
    expect(screen.getByText("FLIGHT LOG")).toBeInTheDocument();
    expect(screen.getByText("Work")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Selected work" })).toBeInTheDocument();
  });

  it("forwards id, tabIndex and headingProps to the heading so it can take focus", () => {
    render(
      <SectionHeader
        eyebrow="FLIGHT LOG"
        title="Selected work"
        id="work-heading"
        tabIndex={-1}
        headingProps={{ "aria-describedby": "x", className: "extra" }}
      />,
    );
    const heading = screen.getByRole("heading");
    expect(heading).toHaveAttribute("id", "work-heading");
    expect(heading).toHaveAttribute("tabindex", "-1");
    expect(heading).toHaveAttribute("aria-describedby", "x");
    expect(heading).toHaveClass("extra", "text-h2");
    heading.focus();
    expect(heading).toHaveFocus();
  });

  it("lets the level and the size be chosen separately", () => {
    render(<SectionHeader eyebrow="MISSION" title="Mission" as="h3" size="h2" />);
    expect(screen.getByRole("heading", { level: 3 })).toHaveClass("text-h2");
  });

  it("renders the intro only when given", () => {
    const { rerender } = render(<SectionHeader eyebrow="A" title="T" />);
    expect(screen.queryByText("Intro line")).toBeNull();
    rerender(<SectionHeader eyebrow="A" title="T" intro="Intro line" />);
    expect(screen.getByText("Intro line")).toBeInTheDocument();
  });
});

describe("Card", () => {
  it("is a surface with the card radius and the soft shadow", () => {
    render(<Card data-testid="card">Body</Card>);
    expect(screen.getByTestId("card")).toHaveClass("bg-surface", "rounded-card", "shadow-card");
  });

  it("lifts only when interactive, by transform", () => {
    const { rerender } = render(<Card data-testid="card">Body</Card>);
    expect(screen.getByTestId("card")).not.toHaveClass("hover:-translate-y-0.5");
    rerender(
      <Card data-testid="card" interactive>
        Body
      </Card>,
    );
    expect(screen.getByTestId("card")).toHaveClass(
      "hover:-translate-y-0.5",
      "transition-transform",
    );
  });

  it("renders the chosen element and keeps one link for a clickable card", () => {
    render(
      <Card as="article" interactive>
        <a href="#case-study" className={cardLinkClassName}>
          Read
        </a>
      </Card>,
    );
    expect(screen.getByRole("article")).toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });
});
