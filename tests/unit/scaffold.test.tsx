import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import HomePage from "@/app/page";

// Proves the unit test wiring: jsdom, Testing Library, jest-dom matchers, JSX and the "@/" alias.
describe("unit test scaffold", () => {
  it("renders a component imported through the @/ alias", () => {
    render(<HomePage />);
    expect(screen.getByRole("main")).toBeInTheDocument();
  });
});
