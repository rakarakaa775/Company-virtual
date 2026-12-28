import sharp from "sharp";
import { describe, expect, it } from "vitest";

import { createAssetProductionBrief } from "../../modules/organization/application/design-brief";
import { engineerGeneratedAsset } from "../../modules/organization/application/asset-engineering";
import type { GeneratedAsset } from "../../modules/organization/application/asset-creation";

const brief = createAssetProductionBrief({
  assetName: "Grass Base",
  category: "terrain",
  description: "Raw temperate grass terrain master.",
  version: "V1",
  width: 64,
  height: 64,
  format: "png",
  colorMode: "RGBA",
  alpha: "opaque",
  tiling: { horizontal: "required", vertical: "required" },
  constraints: ["Use crisp pixel art with no anti-aliasing."],
});

async function createPng(
  width = 64,
  height = 64,
  alpha = 1,
  channels: 3 | 4 = 4,
): Promise<Buffer> {
  return sharp({
    create: {
      width,
      height,
      channels,
      background: { r: 40, g: 120, b: 50, alpha },
    },
  })
    .png()
    .toBuffer();
}

function generatedAsset(data: Uint8Array, mediaType = "image/png"): GeneratedAsset {
  return {
    data,
    mediaType,
    provider: "test-provider",
    model: "test-model",
    prompt: "test prompt",
  };
}

describe("Asset Engineering skill", () => {
  it("validates a real PNG and returns its SHA-256 checksum", async () => {
    const data = await createPng();

    const report = await engineerGeneratedAsset(generatedAsset(data), brief);

    expect(report.status).toBe("passed");
    expect(report.metadata).toMatchObject({
      width: 64,
      height: 64,
      bitDepth: 8,
      colorType: 6,
      colorMode: "RGBA",
      hasTransparency: false,
    });
    expect(report.byteLength).toBe(data.byteLength);
    expect(report.sha256).toMatch(/^[a-f0-9]{64}$/);
    expect(report.checks.every((check) => check.status === "passed")).toBe(true);
  });

  it("rejects dimensions that differ from the production brief", async () => {
    const report = await engineerGeneratedAsset(
      generatedAsset(await createPng(32, 64)),
      brief,
    );

    expect(report.status).toBe("failed");
    expect(report.checks.find((check) => check.id === "dimensions")?.status).toBe(
      "failed",
    );
  });

  it("rejects transparent pixels when the brief requires opaque alpha", async () => {
    const report = await engineerGeneratedAsset(
      generatedAsset(await createPng(64, 64, 0.5)),
      brief,
    );

    expect(report.status).toBe("failed");
    expect(report.metadata?.hasTransparency).toBe(true);
    expect(report.checks.find((check) => check.id === "alpha-policy")?.status).toBe(
      "failed",
    );
  });

  it("rejects RGB output when the brief requires RGBA", async () => {
    const report = await engineerGeneratedAsset(
      generatedAsset(await createPng(64, 64, 1, 3)),
      brief,
    );

    expect(report.status).toBe("failed");
    expect(report.metadata?.colorMode).toBe("RGB");
    expect(report.checks.find((check) => check.id === "color-mode")?.status).toBe(
      "failed",
    );
  });

  it("rejects invalid media types and malformed PNG data", async () => {
    const report = await engineerGeneratedAsset(
      generatedAsset(new Uint8Array([1, 2, 3]), "image/jpeg"),
      brief,
    );

    expect(report.status).toBe("failed");
    expect(report.checks.find((check) => check.id === "media-type")?.status).toBe(
      "failed",
    );
    expect(report.checks.find((check) => check.id === "png-signature")?.status).toBe(
      "failed",
    );
    expect(report.sha256).toMatch(/^[a-f0-9]{64}$/);
  });
});
