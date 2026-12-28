import sharp from "sharp";
import {
  engineerGeneratedAsset,
  type AssetEngineeringReport,
} from "./asset-engineering";
import type { GeneratedAsset } from "./asset-creation";
import type { AssetProductionBrief } from "./design-brief";

export type AssetQualityCheck = {
  readonly id: "engineering" | "horizontal-tiling" | "vertical-tiling";
  readonly status: "passed" | "failed" | "not-applicable";
  readonly message: string;
};

export type AssetQualityReport = {
  readonly status: "passed" | "failed";
  readonly checks: readonly AssetQualityCheck[];
  readonly manualReviewRequired: readonly string[];
  readonly engineering: AssetEngineeringReport;
};

export async function qualityAssureGeneratedAsset(
  asset: GeneratedAsset,
  brief: AssetProductionBrief,
): Promise<AssetQualityReport> {
  const engineering = await engineerGeneratedAsset(asset, brief);
  const checks: AssetQualityCheck[] = [
    {
      id: "engineering",
      status: engineering.status,
      message:
        engineering.status === "passed"
          ? "Asset Engineering checks passed."
          : "Asset Engineering reported one or more failures.",
    },
  ];

  if (engineering.status === "passed") {
    const pixels = await sharp(Buffer.from(asset.data))
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const { width, height, channels } = pixels.info;
    const pixelAt = (x: number, y: number, channel: number) =>
      pixels.data[(y * width + x) * channels + channel];

    for (const axis of ["horizontal", "vertical"] as const) {
      const requirement = brief.tiling[axis];
      if (requirement !== "required") {
        checks.push({
          id: `${axis}-tiling`,
          status: "not-applicable",
          message: `${axis} tiling is ${requirement}; no edge-match check was requested.`,
        });
        continue;
      }

      let matches = true;
      const outer = axis === "horizontal" ? height : width;
      const inner = axis === "horizontal" ? width : height;
      for (let line = 0; line < outer && matches; line += 1) {
        for (let channel = 0; channel < channels; channel += 1) {
          const first =
            axis === "horizontal"
              ? pixelAt(0, line, channel)
              : pixelAt(line, 0, channel);
          const last =
            axis === "horizontal"
              ? pixelAt(inner - 1, line, channel)
              : pixelAt(line, inner - 1, channel);
          if (first !== last) {
            matches = false;
            break;
          }
        }
      }

      checks.push({
        id: `${axis}-tiling`,
        status: matches ? "passed" : "failed",
        message: matches
          ? `${axis} opposite edge pixels match exactly.`
          : `${axis} opposite edge pixels differ; exact edge match failed.`,
      });
    }
  } else {
    for (const axis of ["horizontal", "vertical"] as const) {
      checks.push({
        id: `${axis}-tiling`,
        status: "not-applicable",
        message: "Skipped because Asset Engineering failed.",
      });
    }
  }

  return {
    status: checks.some((check) => check.status === "failed") ? "failed" : "passed",
    checks,
    manualReviewRequired: [
      ...brief.constraints,
      "Review visual quality, pixel-art consistency, and whether the asset satisfies the intended art direction.",
      "Confirm provenance, input rights, and licensing evidence independently.",
    ],
    engineering,
  };
}
