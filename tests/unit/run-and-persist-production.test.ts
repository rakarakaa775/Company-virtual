import sharp from "sharp";
import { describe, expect, it, vi } from "vitest";
import type { GeneratedAsset } from "../../modules/organization/application/asset-creation";
import { createAssetProductionBrief } from "../../modules/organization/application/design-brief";
import {
  runAndPersistProduction,
  type ProductionExecutionState,
} from "../../modules/organization/application/run-and-persist-production";
import type { ProductionAssetRepository } from "../../modules/organization/application/persist-production-artifact";

const brief = createAssetProductionBrief({
  assetName: "Grass Base",
  category: "terrain",
  description: "Raw grass.",
  version: "V1",
  width: 4,
  height: 3,
  format: "png",
  colorMode: "RGBA",
  alpha: "opaque",
  tiling: { horizontal: "required", vertical: "required" },
  constraints: [],
});

async function makeAsset(): Promise<GeneratedAsset> {
  const pixels = [
    [20, 30, 40, 255, 50, 60, 70, 255, 80, 90, 100, 255, 20, 30, 40, 255],
    [21, 31, 41, 255, 51, 61, 71, 255, 81, 91, 101, 255, 21, 31, 41, 255],
    [20, 30, 40, 255, 50, 60, 70, 255, 80, 90, 100, 255, 20, 30, 40, 255],
  ].flat();
  const data = await sharp(Buffer.from(pixels), {
    raw: { width: 4, height: 3, channels: 4 },
  })
    .png()
    .toBuffer();
  return {
    data,
    mediaType: "image/png",
    provider: "test",
    model: "test",
    prompt: "test",
  };
}

function repository(): ProductionAssetRepository {
  return {
    saveRun: vi.fn(async () => undefined),
    getRun: vi.fn(async () => undefined),
    listRuns: vi.fn(async () => []),
    saveAsset: vi.fn(async () => undefined),
    savePreview: vi.fn(async () => undefined),
    saveEvidenceFile: vi.fn(async () => undefined),
    saveArtifact: vi.fn(async () => undefined),
    saveApproval: vi.fn(async () => undefined),
    getArtifact: vi.fn(async () => undefined),
    listArtifacts: vi.fn(async () => []),
    getApproval: vi.fn(async () => undefined),
  };
}

describe("server production orchestration", () => {
  it("persists a completed workflow and its run journal", async () => {
    const repo = repository();
    const asset = await makeAsset();
    const executor = vi.fn(
      async ({
        previousOutput,
      }: {
        previousOutput: ProductionExecutionState | undefined;
      }) => ({
        ...previousOutput,
        id: "grass-v1",
        storageKey: "terrain/grass/grass-v1.png",
        brief,
        asset,
        evidence: {
          files: [],
          sourceMaterials: [
            {
              id: "reference-01",
              name: "Reference",
              source: "user-upload",
              rightsStatus: "claimed" as const,
              license: "Owner rights claim; supporting evidence pending.",
            },
          ],
          generation: { requestId: "request-001" },
          revisions: [],
          visualReview: { status: "not-reviewed" as const, findings: [] },
          rightsReview: { status: "pending" as const, evidenceReferences: [] },
        },
      }),
    );

    const result = await runAndPersistProduction(repo, executor, { timeoutMs: 1000 });

    expect(result.workflow.status).toBe("completed");
    expect(result.engineering?.status).toBe("passed");
    expect(result.quality?.status).toBe("passed");
    expect(result.persistence?.approval.status).toBe("pending");
    expect(repo.saveAsset).toHaveBeenCalledOnce();
    expect(repo.saveArtifact).toHaveBeenCalledOnce();
    expect(repo.saveArtifact).toHaveBeenCalledWith(
      expect.objectContaining({
        evidence: expect.objectContaining({
          sourceMaterials: [expect.objectContaining({ id: "reference-01" })],
          generation: { requestId: "request-001" },
          rightsReview: expect.objectContaining({ status: "pending" }),
        }),
      }),
    );
    expect(repo.saveApproval).toHaveBeenCalledOnce();
    expect(repo.saveRun).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "completed",
        artifactId: "grass-v1",
        stages: expect.arrayContaining([
          expect.objectContaining({ status: "completed" }),
        ]),
      }),
    );
    expect(executor).toHaveBeenCalledTimes(4);
  });

  it("persists failed workflow stages without persisting an artifact", async () => {
    const repo = repository();
    const executor = vi.fn(async () => {
      throw new Error("generation failed");
    });

    const result = await runAndPersistProduction(repo, executor, { timeoutMs: 1000 });

    expect(result.workflow.status).toBe("failed");
    expect(result.persistence).toBeUndefined();
    expect(repo.saveAsset).not.toHaveBeenCalled();
    expect(repo.saveArtifact).not.toHaveBeenCalled();
    expect(repo.saveApproval).not.toHaveBeenCalled();
    expect(repo.saveRun).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "failed",
        stages: expect.arrayContaining([
          expect.objectContaining({
            status: "failed",
            error: "generation failed",
          }),
        ]),
      }),
    );
  });

  it("journals assets that fail QA without persisting them", async () => {
    const repo = repository();
    const asset = { ...(await makeAsset()), data: new Uint8Array([1, 2, 3]) };
    const executor = vi.fn(async () => ({
      id: "bad-asset",
      storageKey: "terrain/grass/bad.png",
      brief,
      asset,
      evidence: {
        files: [],
        sourceMaterials: [
          {
            id: "reference-01",
            name: "Reference",
            source: "user-upload",
            rightsStatus: "claimed" as const,
            license: "Owner rights claim; supporting evidence pending.",
          },
        ],
        generation: { requestId: "request-001" },
        revisions: [],
        visualReview: { status: "not-reviewed" as const, findings: [] },
        rightsReview: { status: "pending" as const, evidenceReferences: [] },
      },
    }));

    const result = await runAndPersistProduction(repo, executor, { timeoutMs: 1000 });

    expect(result.workflow.status).toBe("completed");
    expect(result.quality?.status).toBe("failed");
    expect(result.persistence).toBeUndefined();
    expect(repo.saveAsset).not.toHaveBeenCalled();
    expect(repo.saveRun).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "quality-failed",
        qualityStatus: "failed",
      }),
    );
  });
});
