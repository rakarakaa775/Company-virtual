import { describe, expect, it, vi } from "vitest";
import type { GeneratedAsset } from "../../modules/organization/application/asset-creation";
import type { AssetEngineeringReport } from "../../modules/organization/application/asset-engineering";
import { createAssetProductionBrief } from "../../modules/organization/application/design-brief";
import { persistProductionArtifact } from "../../modules/organization/application/persist-production-artifact";
import type { AssetQualityReport } from "../../modules/organization/application/quality-assurance";
import type { ProductionAssetRepository } from "../../modules/organization/application/persist-production-artifact";

const asset: GeneratedAsset = {
  data: new Uint8Array([1]),
  mediaType: "image/png",
  provider: "test-provider",
  model: "test-model",
  prompt: "test prompt",
};

const engineering: AssetEngineeringReport = {
  status: "passed",
  checks: [],
  byteLength: 1,
  sha256: "4bf5122f344554c53bde2ebb8cd2b7e3d1600ad631c385a5d7cce23c7785459a",
};

const quality: AssetQualityReport = {
  status: "passed",
  checks: [],
  manualReviewRequired: [],
  engineering,
};

const brief = createAssetProductionBrief({
  assetName: "Grass Base",
  category: "terrain",
  description: "Raw grass.",
  version: "V1",
  width: 64,
  height: 64,
  format: "png",
  colorMode: "RGBA",
  alpha: "opaque",
  tiling: { horizontal: "required", vertical: "required" },
  constraints: [],
});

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

describe("production artifact persistence", () => {
  it("stores bytes, metadata, then pending owner approval", async () => {
    const repo = repository();
    const order: string[] = [];
    vi.mocked(repo.saveAsset).mockImplementation(async () => {
      order.push("asset");
    });
    vi.mocked(repo.saveArtifact).mockImplementation(async () => {
      order.push("artifact");
    });
    vi.mocked(repo.saveApproval).mockImplementation(async () => {
      order.push("approval");
    });

    const result = await persistProductionArtifact(repo, {
      id: "artifact-001",
      storageKey: "terrain/grass/artifact-001.png",
      asset,
      brief,
      engineering,
      quality,
      createdAt: "2026-12-28T00:00:00.000Z",
    });

    expect(order).toEqual(["asset", "artifact", "approval"]);
    expect(repo.saveAsset).toHaveBeenCalledWith(
      "terrain/grass/artifact-001.png",
      asset.data,
    );
    expect(repo.saveArtifact).toHaveBeenCalledWith(result.artifact);
    expect(repo.saveApproval).toHaveBeenCalledWith({
      artifactId: "artifact-001",
      status: "pending",
    });
    expect(result.artifact.file.storageKey).toBe("terrain/grass/artifact-001.png");
  });

  it("stores preview bytes before artifact metadata and links the exact preview key", async () => {
    const repo = repository();
    const order: string[] = [];
    vi.mocked(repo.saveAsset).mockImplementation(async () => {
      order.push("asset");
    });
    vi.mocked(repo.savePreview).mockImplementation(async () => {
      order.push("preview");
    });
    vi.mocked(repo.saveArtifact).mockImplementation(async () => {
      order.push("artifact");
    });
    vi.mocked(repo.saveApproval).mockImplementation(async () => {
      order.push("approval");
    });
    const preview = new Uint8Array([7, 8, 9]);
    const evidence = {
      files: [],
      sourceMaterials: [],
      generation: {},
      revisions: [],
      visualReview: {
        status: "not-reviewed" as const,
        findings: [],
        previewStorageKey: "grass/artifact-001-preview.png",
      },
      rightsReview: { status: "not-reviewed" as const, evidenceReferences: [] },
    };

    const result = await persistProductionArtifact(repo, {
      id: "artifact-001",
      storageKey: "terrain/grass/artifact-001.png",
      asset,
      brief,
      engineering,
      quality,
      evidence,
      preview: {
        storageKey: "grass/artifact-001-preview.png",
        data: preview,
      },
    });

    expect(order).toEqual(["asset", "preview", "artifact", "approval"]);
    expect(repo.savePreview).toHaveBeenCalledWith(
      "grass/artifact-001-preview.png",
      preview,
    );
    expect(result.artifact.evidence.visualReview.previewStorageKey).toBe(
      "grass/artifact-001-preview.png",
    );
  });

  it("rejects a preview key without preview bytes before writing", async () => {
    const repo = repository();
    await expect(
      persistProductionArtifact(repo, {
        id: "artifact-preview-missing",
        storageKey: "terrain/grass/artifact-preview-missing.png",
        asset,
        brief,
        engineering,
        quality,
        evidence: {
          files: [],
          sourceMaterials: [],
          generation: {},
          revisions: [],
          visualReview: {
            status: "not-reviewed",
            findings: [],
            previewStorageKey: "previews/missing.png",
          },
          rightsReview: { status: "not-reviewed", evidenceReferences: [] },
        },
      }),
    ).rejects.toThrow("Preview storage key was provided without preview bytes.");
    expect(repo.saveAsset).not.toHaveBeenCalled();
    expect(repo.savePreview).not.toHaveBeenCalled();
  });

  it("rejects preview bytes that do not match evidence metadata before writing", async () => {
    const repo = repository();
    await expect(
      persistProductionArtifact(repo, {
        id: "artifact-preview-mismatch",
        storageKey: "terrain/grass/artifact-preview-mismatch.png",
        asset,
        brief,
        engineering,
        quality,
        evidence: {
          files: [],
          sourceMaterials: [],
          generation: {},
          revisions: [],
          visualReview: {
            status: "not-reviewed",
            findings: [],
            previewStorageKey: "previews/expected.png",
          },
          rightsReview: { status: "not-reviewed", evidenceReferences: [] },
        },
        preview: { storageKey: "previews/other.png", data: new Uint8Array([1]) },
      }),
    ).rejects.toThrow("Preview bytes must match the evidence preview storage key.");
    expect(repo.saveAsset).not.toHaveBeenCalled();
    expect(repo.savePreview).not.toHaveBeenCalled();
  });

  it("stores evidence files and records their computed checksum and source link", async () => {
    const repo = repository();
    const evidenceBytes = new Uint8Array([4, 5, 6, 7]);
    const result = await persistProductionArtifact(repo, {
      id: "artifact-evidence",
      storageKey: "terrain/grass/artifact-evidence.png",
      asset,
      brief,
      engineering,
      quality,
      evidence: {
        files: [],
        sourceMaterials: [
          {
            id: "source-001",
            name: "Reference image",
            source: "User supplied",
            rightsStatus: "not-provided",
          },
        ],
        generation: {},
        revisions: [],
        visualReview: { status: "not-reviewed", findings: [] },
        rightsReview: { status: "not-reviewed", evidenceReferences: [] },
      },
      evidenceFiles: [
        {
          id: "evidence-001",
          kind: "source-material",
          sourceMaterialId: "source-001",
          fileName: "reference.png",
          mediaType: "image/png",
          storageKey: "sources/evidence-001.png",
          data: evidenceBytes,
          capturedAt: "2026-12-28T00:00:00.000Z",
        },
      ],
    });

    expect(repo.saveEvidenceFile).toHaveBeenCalledWith(
      "sources/evidence-001.png",
      evidenceBytes,
    );
    expect(result.artifact.evidence.files).toEqual([
      {
        id: "evidence-001",
        kind: "source-material",
        sourceMaterialId: "source-001",
        fileName: "reference.png",
        mediaType: "image/png",
        byteLength: 4,
        sha256: "c6d44cf418f610e3fe9e1d9294ff43def81c6cdcad6cbb1820cff48d3aa4355d",
        storageKey: "sources/evidence-001.png",
        capturedAt: "2026-12-28T00:00:00.000Z",
      },
    ]);
  });

  it("rejects evidence metadata without corresponding binary bytes", async () => {
    const repo = repository();
    await expect(
      persistProductionArtifact(repo, {
        id: "artifact-evidence-missing",
        storageKey: "terrain/grass/artifact-evidence-missing.png",
        asset,
        brief,
        engineering,
        quality,
        evidence: {
          files: [
            {
              id: "evidence-001",
              kind: "other",
              fileName: "proof.pdf",
              mediaType: "application/pdf",
              byteLength: 2,
              sha256: "a".repeat(64),
              storageKey: "proof.pdf",
              capturedAt: "2026-12-28T00:00:00.000Z",
            },
          ],
          sourceMaterials: [],
          generation: {},
          revisions: [],
          visualReview: { status: "not-reviewed", findings: [] },
          rightsReview: { status: "not-reviewed", evidenceReferences: [] },
        },
      }),
    ).rejects.toThrow("Evidence file metadata must be supplied with its binary bytes.");
    expect(repo.saveAsset).not.toHaveBeenCalled();
  });

  it("does not write anything when engineering or QA fails", async () => {
    const repo = repository();

    await expect(
      persistProductionArtifact(repo, {
        id: "artifact-002",
        storageKey: "terrain/grass/artifact-002.png",
        asset,
        brief,
        engineering: { ...engineering, status: "failed" },
        quality,
      }),
    ).rejects.toThrow(
      "Only assets that pass engineering and QA can be recorded for approval.",
    );

    expect(repo.saveAsset).not.toHaveBeenCalled();
    expect(repo.saveArtifact).not.toHaveBeenCalled();
    expect(repo.saveApproval).not.toHaveBeenCalled();
  });

  it("stops subsequent writes when asset storage fails", async () => {
    const repo = repository();
    vi.mocked(repo.saveAsset).mockRejectedValue(new Error("disk unavailable"));

    await expect(
      persistProductionArtifact(repo, {
        id: "artifact-003",
        storageKey: "terrain/grass/artifact-003.png",
        asset,
        brief,
        engineering,
        quality,
      }),
    ).rejects.toThrow("disk unavailable");

    expect(repo.saveArtifact).not.toHaveBeenCalled();
    expect(repo.saveApproval).not.toHaveBeenCalled();
  });
});
