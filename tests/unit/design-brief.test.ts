import { describe, expect, it } from "vitest";

import { createAssetProductionBrief } from "../../modules/organization/application/design-brief";

const validRequest = {
  assetName: "Grass Base",
  category: "terrain",
  description: "Raw temperate grass terrain master.",
  version: "V1" as const,
  width: 64,
  height: 64,
  format: "png" as const,
  colorMode: "RGBA" as const,
  alpha: "opaque" as const,
  tiling: {
    horizontal: "required" as const,
    vertical: "required" as const,
  },
  constraints: ["Use crisp pixel art with no anti-aliasing."],
};

describe("Design & Brief skill", () => {
  it("creates a normalized brief with explicit output and tiling criteria", () => {
    const brief = createAssetProductionBrief({
      ...validRequest,
      assetName: "  Grass Base  ",
    });

    expect(brief.assetName).toBe("Grass Base");
    expect(brief.output).toEqual({
      width: 64,
      height: 64,
      format: "png",
      colorMode: "RGBA",
      alpha: "opaque",
    });
    expect(brief.tiling).toEqual({
      horizontal: "required",
      vertical: "required",
    });
    expect(brief.acceptanceCriteria).toContain("Horizontal tiling is required.");
    expect(brief.acceptanceCriteria).toContain(
      "Constraint is satisfied: Use crisp pixel art with no anti-aliasing.",
    );
  });

  it("rejects missing required text", () => {
    expect(() =>
      createAssetProductionBrief({ ...validRequest, description: "  " }),
    ).toThrow("Description is required.");
  });

  it("rejects non-positive or fractional dimensions", () => {
    expect(() => createAssetProductionBrief({ ...validRequest, width: 0 })).toThrow(
      "Width must be a positive integer.",
    );
    expect(() => createAssetProductionBrief({ ...validRequest, height: 32.5 })).toThrow(
      "Height must be a positive integer.",
    );
  });

  it("rejects transparent RGB output", () => {
    expect(() =>
      createAssetProductionBrief({
        ...validRequest,
        colorMode: "RGB",
        alpha: "transparent",
      }),
    ).toThrow("Transparent output requires RGBA color mode.");
  });

  it("rejects blank constraints instead of silently dropping them", () => {
    expect(() =>
      createAssetProductionBrief({
        ...validRequest,
        constraints: ["keep palette limited", "  "],
      }),
    ).toThrow("Constraint 2 is required.");
  });
});
