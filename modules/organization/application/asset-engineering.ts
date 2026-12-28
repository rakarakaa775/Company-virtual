import { createHash } from "node:crypto";
import sharp from "sharp";

import type { GeneratedAsset } from "./asset-creation";
import type { AssetProductionBrief } from "./design-brief";

export type AssetEngineeringCheck = {
  readonly id:
    | "media-type"
    | "png-signature"
    | "dimensions"
    | "bit-depth"
    | "color-mode"
    | "alpha-policy"
    | "integrity";
  readonly status: "passed" | "failed";
  readonly message: string;
};

export type AssetEngineeringReport = {
  readonly status: "passed" | "failed";
  readonly checks: readonly AssetEngineeringCheck[];
  readonly metadata?: {
    readonly width: number;
    readonly height: number;
    readonly bitDepth: number;
    readonly colorType: number;
    readonly colorMode: "RGB" | "RGBA" | "unsupported";
    readonly hasTransparency: boolean;
  };
  readonly byteLength: number;
  readonly sha256: string;
};

const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

export async function engineerGeneratedAsset(
  asset: GeneratedAsset,
  brief: AssetProductionBrief,
): Promise<AssetEngineeringReport> {
  const data = Buffer.from(asset.data);
  const sha256 = createHash("sha256").update(data).digest("hex");
  const checks: AssetEngineeringCheck[] = [];
  const addCheck = (
    id: AssetEngineeringCheck["id"],
    passed: boolean,
    message: string,
  ) => checks.push({ id, status: passed ? "passed" : "failed", message });

  addCheck(
    "media-type",
    asset.mediaType === "image/png",
    asset.mediaType === "image/png"
      ? "Generator media type is image/png."
      : `Expected image/png; received ${asset.mediaType}.`,
  );

  const hasSignature = data.length >= 26 && data.subarray(0, 8).equals(PNG_SIGNATURE);
  addCheck(
    "png-signature",
    hasSignature,
    hasSignature
      ? "PNG signature is valid."
      : "File does not contain a valid PNG header.",
  );

  let metadata: AssetEngineeringReport["metadata"];
  if (hasSignature) {
    try {
      const image = sharp(data, { failOn: "error" });
      const decodedMetadata = await image.metadata();
      const width = decodedMetadata.width ?? 0;
      const height = decodedMetadata.height ?? 0;
      const bitDepth = data[24] ?? 0;
      const colorType = data[25] ?? -1;
      const colorMode =
        colorType === 2 ? "RGB" : colorType === 6 ? "RGBA" : "unsupported";
      const decoded = await image
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
      let hasTransparency = false;

      for (let index = 3; index < decoded.data.length; index += decoded.info.channels) {
        if (decoded.data[index] !== 255) {
          hasTransparency = true;
          break;
        }
      }

      metadata = { width, height, bitDepth, colorType, colorMode, hasTransparency };
      addCheck(
        "dimensions",
        width === brief.output.width && height === brief.output.height,
        width === brief.output.width && height === brief.output.height
          ? `Dimensions match ${width}×${height}.`
          : `Expected ${brief.output.width}×${brief.output.height}; received ${width}×${height}.`,
      );
      addCheck(
        "bit-depth",
        bitDepth === 8,
        bitDepth === 8
          ? "PNG bit depth is 8-bit."
          : `Expected 8-bit PNG; received ${bitDepth}-bit.`,
      );
      addCheck(
        "color-mode",
        colorMode === brief.output.colorMode,
        colorMode === brief.output.colorMode
          ? `PNG color mode is ${colorMode}.`
          : `Expected ${brief.output.colorMode}; received ${colorMode}.`,
      );
      const alphaMatches =
        brief.output.alpha === "opaque" ? !hasTransparency : hasTransparency;
      addCheck(
        "alpha-policy",
        alphaMatches,
        alphaMatches
          ? `Pixel alpha matches the ${brief.output.alpha} policy.`
          : `Pixel alpha does not match the ${brief.output.alpha} policy.`,
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      addCheck("integrity", false, `PNG decoding failed: ${message}`);
    }
  } else {
    addCheck("integrity", false, "PNG structure could not be decoded.");
  }

  if (hasSignature && !checks.some((check) => check.id === "integrity")) {
    addCheck("integrity", true, "PNG decoded successfully; SHA-256 calculated.");
  }

  return {
    status: checks.every((check) => check.status === "passed") ? "passed" : "failed",
    checks,
    ...(metadata ? { metadata } : {}),
    byteLength: data.byteLength,
    sha256,
  };
}
