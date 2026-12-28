import sharp from "sharp";
import { describe, expect, it } from "vitest";
import type { GeneratedAsset } from "../../modules/organization/application/asset-creation";
import { createAssetProductionBrief } from "../../modules/organization/application/design-brief";
import { qualityAssureGeneratedAsset } from "../../modules/organization/application/quality-assurance";

const brief = createAssetProductionBrief({
  assetName: "Grass Base",
  category: "terrain",
  description: "Raw temperate grass terrain master.",
  version: "V1",
  width: 4,
  height: 3,
  format: "png",
  colorMode: "RGBA",
  alpha: "opaque",
  tiling: { horizontal: "required", vertical: "required" },
  constraints: ["Use crisp pixel art with no anti-aliasing."],
});

async function createPng(pixels: readonly number[]): Promise<Buffer> {
  return sharp(Buffer.from(pixels), { raw: { width: 4, height: 3, channels: 4 } })
    .png()
    .toBuffer();
}

function asset(data: Uint8Array): GeneratedAsset {
  return {
    data,
    mediaType: "image/png",
    provider: "test-provider",
    model: "test-model",
    prompt: "test prompt",
  };
}

const seamlessPixels = [
  [20, 30, 40, 255, 50, 60, 70, 255, 80, 90, 100, 255, 20, 30, 40, 255],
  [21, 31, 41, 255, 51, 61, 71, 255, 81, 91, 101, 255, 21, 31, 41, 255],
  [20, 30, 40, 255, 50, 60, 70, 255, 80, 90, 100, 255, 20, 30, 40, 255],
].flat();

describe("Quality Assurance skill", () => {
  it("passes exact horizontal and vertical edge matches", async () => {
    const report = await qualityAssureGeneratedAsset(
      asset(await createPng(seamlessPixels)),
      brief,
    );
    expect(report.status).toBe("passed");
    expect(report.checks.map((check) => check.status)).toEqual([
      "passed",
      "passed",
      "passed",
    ]);
    expect(report.manualReviewRequired).toHaveLength(3);
  });

  it("fails when required horizontal edges differ", async () => {
    const pixels = seamlessPixels.slice();
    pixels[0] = 99;
    const report = await qualityAssureGeneratedAsset(
      asset(await createPng(pixels)),
      brief,
    );
    expect(report.status).toBe("failed");
    expect(
      report.checks.find((check) => check.id === "horizontal-tiling")?.status,
    ).toBe("failed");
  });

  it("skips axes that are not required", async () => {
    const nonTiledBrief = createAssetProductionBrief({
      assetName: "Grass Base",
      category: "terrain",
      description: "Raw temperate grass terrain master.",
      version: "V1",
      width: 4,
      height: 3,
      format: "png",
      colorMode: "RGBA",
      alpha: "opaque",
      tiling: { horizontal: "not-required", vertical: "not-applicable" },
      constraints: [],
    });
    const report = await qualityAssureGeneratedAsset(
      asset(await createPng(seamlessPixels)),
      nonTiledBrief,
    );
    expect(report.status).toBe("passed");
    expect(report.checks.slice(1).map((check) => check.status)).toEqual([
      "not-applicable",
      "not-applicable",
    ]);
  });

  it("skips edge checks when engineering validation fails", async () => {
    const data = await sharp({
      create: {
        width: 2,
        height: 3,
        channels: 4,
        background: { r: 10, g: 20, b: 30, alpha: 1 },
      },
    })
      .png()
      .toBuffer();
    const report = await qualityAssureGeneratedAsset(asset(data), brief);
    expect(report.status).toBe("failed");
    expect(
      report.checks.slice(1).every((check) => check.status === "not-applicable"),
    ).toBe(true);
  });
});
