export type TilingRequirement = "required" | "not-required" | "not-applicable";

export type AssetBriefRequest = {
  readonly assetName: string;
  readonly category: string;
  readonly description: string;
  readonly version: "V1" | "V2" | "V3" | "V4" | "V5";
  readonly width: number;
  readonly height: number;
  readonly format: "png";
  readonly colorMode: "RGBA" | "RGB";
  readonly alpha: "opaque" | "transparent";
  readonly tiling: {
    readonly horizontal: TilingRequirement;
    readonly vertical: TilingRequirement;
  };
  readonly constraints: readonly string[];
};

export type AssetProductionBrief = {
  readonly assetName: string;
  readonly category: string;
  readonly description: string;
  readonly version: AssetBriefRequest["version"];
  readonly output: {
    readonly width: number;
    readonly height: number;
    readonly format: "png";
    readonly colorMode: AssetBriefRequest["colorMode"];
    readonly alpha: AssetBriefRequest["alpha"];
  };
  readonly tiling: AssetBriefRequest["tiling"];
  readonly constraints: readonly string[];
  readonly acceptanceCriteria: readonly string[];
};

function requireText(value: string, field: string): string {
  const normalized = value.trim();
  if (!normalized) throw new Error(`${field} is required.`);
  return normalized;
}

export function createAssetProductionBrief(
  request: AssetBriefRequest,
): AssetProductionBrief {
  const assetName = requireText(request.assetName, "Asset name");
  const category = requireText(request.category, "Category");
  const description = requireText(request.description, "Description");

  if (!Number.isInteger(request.width) || request.width <= 0) {
    throw new RangeError("Width must be a positive integer.");
  }
  if (!Number.isInteger(request.height) || request.height <= 0) {
    throw new RangeError("Height must be a positive integer.");
  }
  if (request.colorMode === "RGB" && request.alpha === "transparent") {
    throw new Error("Transparent output requires RGBA color mode.");
  }

  const constraints = request.constraints.map((constraint, index) =>
    requireText(constraint, `Constraint ${index + 1}`),
  );
  const acceptanceCriteria = [
    `Asset identity and category match the approved brief: ${assetName} (${category}).`,
    `Output is a ${request.width}×${request.height} ${request.format.toUpperCase()} image.`,
    `Color mode is ${request.colorMode} with ${request.alpha} alpha.`,
    `Horizontal tiling is ${request.tiling.horizontal}.`,
    `Vertical tiling is ${request.tiling.vertical}.`,
    ...constraints.map((constraint) => `Constraint is satisfied: ${constraint}`),
  ];

  return {
    assetName,
    category,
    description,
    version: request.version,
    output: {
      width: request.width,
      height: request.height,
      format: request.format,
      colorMode: request.colorMode,
      alpha: request.alpha,
    },
    tiling: request.tiling,
    constraints,
    acceptanceCriteria,
  };
}
