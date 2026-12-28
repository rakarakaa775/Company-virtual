import { render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import HomePage from "../../app/page";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("Vendrith AI home page", () => {
  it("shows the product identity and single-agent production overview", async () => {
    vi.stubEnv("VENDRITH_ASSET_STORAGE_DIR", "");
    render(await HomePage());
    expect(
      screen.getByRole("heading", { level: 1, name: "Vendrith AI" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Production agents")).toBeInTheDocument();
    expect(screen.getByText("Sequential skills")).toBeInTheDocument();
    expect(screen.getByText("Final authority")).toBeInTheDocument();
  });

  it("shows the four sequential production skills", async () => {
    vi.stubEnv("VENDRITH_ASSET_STORAGE_DIR", "");
    render(await HomePage());
    const section = screen
      .getByRole("heading", { level: 2, name: "Asset production workflow" })
      .closest("section");
    expect(section).not.toBeNull();
    for (const name of [
      "Design & Brief",
      "Asset Creation",
      "Asset Engineering",
      "Quality Assurance",
    ]) {
      expect(
        within(section as HTMLElement).getByRole("heading", { level: 3, name }),
      ).toBeInTheDocument();
    }
    expect(within(section as HTMLElement).getAllByRole("article")).toHaveLength(4);
  });

  it("shows a clear empty configuration state without inventing production data", async () => {
    vi.stubEnv("VENDRITH_ASSET_STORAGE_DIR", "");
    render(await HomePage());
    expect(
      screen.getByRole("heading", { level: 2, name: "Production dashboard" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Storage not configured")).toBeInTheDocument();
    expect(
      screen.getByText(/Production records are not connected/i),
    ).toBeInTheDocument();
  });

  it("states that owner approval is required", async () => {
    vi.stubEnv("VENDRITH_ASSET_STORAGE_DIR", "");
    render(await HomePage());
    expect(
      screen.getByRole("heading", { level: 2, name: "Owner approval" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/final acceptance remains with the owner/i),
    ).toBeInTheDocument();
  });
});
