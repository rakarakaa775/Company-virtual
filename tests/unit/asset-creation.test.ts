import { describe, expect, it, vi } from "vitest";

import { createAssetProductionBrief } from "../../modules/organization/application/design-brief";
import {
  buildAssetGenerationPrompt,
  createAsset,
  type AssetGenerationProvider,
} from "../../modules/organization/application/asset-creation";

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

describe("Asset Creation skill", () => {
  it("builds a generation prompt from the approved brief", () => {
    const prompt = buildAssetGenerationPrompt(brief);

    expect(prompt).toContain("Create the asset: Grass Base.");
    expect(prompt).toContain("Output: 64x64 PNG, RGBA, opaque alpha.");
    expect(prompt).toContain("Horizontal tiling: required.");
    expect(prompt).toContain("Vertical tiling: required.");
    expect(prompt).toContain("Use crisp pixel art with no anti-aliasing.");
  });

  it("delegates generation and preserves provider provenance", async () => {
    const data = new Uint8Array([1, 2, 3]);
    const generate = vi.fn(async ({ prompt }: { prompt: string }) => ({
      data,
      mediaType: "image/png",
      provider: "test-provider",
      model: "test-model",
      prompt,
    }));
    const provider: AssetGenerationProvider = { generate };
    const controller = new AbortController();

    const result = await createAsset(brief, provider, controller.signal);

    expect(generate).toHaveBeenCalledOnce();
    expect(result.data).toBe(data);
    expect(result.provider).toBe("test-provider");
    expect(result.model).toBe("test-model");
    expect(result.prompt).toContain("Grass Base");
  });

  it("does not call the provider when already cancelled", async () => {
    const provider: AssetGenerationProvider = {
      generate: vi.fn(),
    };
    const controller = new AbortController();
    controller.abort();

    await expect(createAsset(brief, provider, controller.signal)).rejects.toThrow(
      "Asset creation was cancelled before generation started.",
    );
    expect(provider.generate).not.toHaveBeenCalled();
  });

  it("passes the workflow abort signal to the provider", async () => {
    const controller = new AbortController();
    let receivedSignal: AbortSignal | undefined;
    const provider: AssetGenerationProvider = {
      generate: vi.fn(async (_request, signal) => {
        receivedSignal = signal;
        return {
          data: new Uint8Array(),
          mediaType: "image/png",
          provider: "test-provider",
          model: "test-model",
          prompt: "",
        };
      }),
    };

    await createAsset(brief, provider, controller.signal);

    expect(receivedSignal).toBe(controller.signal);
  });
});
