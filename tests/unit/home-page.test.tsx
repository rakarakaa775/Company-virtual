import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import HomePage from "../../app/page";

describe("Vendrith AI home page", () => {
  it("shows the product identity and organization totals", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Vendrith AI" }),
    ).toBeInTheDocument();

    expect(screen.getByText("Foundation roles")).toBeInTheDocument();
    expect(screen.getByText("Specialist roles")).toBeInTheDocument();
    expect(screen.getByText("Total role definitions")).toBeInTheDocument();
  });

  it("shows all six specialist departments with four roles each", () => {
    render(<HomePage />);

    const departmentSection = screen
      .getByRole("heading", { level: 2, name: "Specialist departments" })
      .closest("section");

    expect(departmentSection).not.toBeNull();

    const departmentNames = [
      "Engineering",
      "Infrastructure",
      "Security & Quality",
      "Research & Intelligence",
      "Product & Design",
      "Business & Operations",
    ];

    for (const name of departmentNames) {
      const heading = within(departmentSection as HTMLElement).getByRole("heading", {
        level: 3,
        name,
      });

      expect(heading).toBeInTheDocument();
      expect(
        within(heading.closest("article") as HTMLElement).getByText(
          /4 specialist roles/,
        ),
      ).toBeInTheDocument();
    }

    expect(
      within(departmentSection as HTMLElement).getAllByRole("article"),
    ).toHaveLength(6);
  });
});
