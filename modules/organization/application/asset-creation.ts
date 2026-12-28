import type { AssetProductionBrief } from "./design-brief";

export type AssetGenerationRequest = {
  readonly brief: AssetProductionBrief;
  readonly prompt: string;
};

export type GeneratedAsset = {
  readonly data: Uint8Array;
  readonly mediaType: string;
  readonly provider: string;
  readonly model: string;
  readonly prompt: string;
};

export type AssetGenerationProvider = {
  generate(
    request: AssetGenerationRequest,
    signal: AbortSignal,
  ): Promise<GeneratedAsset>;
};

export function buildAssetGenerationPrompt(brief: AssetProductionBrief): string {
  return [
    `Create the asset: ${brief.assetName}.`,
    `Category: ${brief.category}.`,
    `Description: ${brief.description}`,
    `Output: ${brief.output.width}x${brief.output.height} ${brief.output.format.toUpperCase()}, ${brief.output.colorMode}, ${brief.output.alpha} alpha.`,
    `Horizontal tiling: ${brief.tiling.horizontal}.`,
    `Vertical tiling: ${brief.tiling.vertical}.`,
    "Acceptance criteria:",
    ...brief.acceptanceCriteria.map((criterion) => `- ${criterion}`),
  ].join("\n");
}

export async function createAsset(
  brief: AssetProductionBrief,
  provider: AssetGenerationProvider,
  signal: AbortSignal,
): Promise<GeneratedAsset> {
  if (signal.aborted) {
    throw new Error("Asset creation was cancelled before generation started.");
  }

  const prompt = buildAssetGenerationPrompt(brief);
  const generated = await provider.generate({ brief, prompt }, signal);

  return {
    ...generated,
    prompt: generated.prompt || prompt,
  };
}
