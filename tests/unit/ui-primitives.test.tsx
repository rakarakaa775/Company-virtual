import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Badge, Card, SectionHeading } from "../../components/ui";

describe("UI foundation primitives", () => {
  it("renders a semantic card surface", () => {
    render(<Card aria-label="Department summary">Engineering</Card>);

    expect(
      screen.getByRole("article", { name: "Department summary" }),
    ).toHaveTextContent("Engineering");
  });

  it("renders status badges with their accessible text", () => {
    render(<Badge tone="success">Foundation established</Badge>);

    expect(screen.getByText("Foundation established")).toBeInTheDocument();
  });

  it("renders a section heading and supporting description", () => {
    render(
      <SectionHeading
        description="A concise explanation of this section."
        eyebrow="Organization"
        title="Specialist departments"
      />,
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "Specialist departments" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("A concise explanation of this section."),
    ).toBeInTheDocument();
  });
});
