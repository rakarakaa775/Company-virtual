import { createHash } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { verifyProductionEvidenceFiles } from "../../modules/organization/application/verify-production-evidence";
import type { ProductionArtifactRecord } from "../../modules/organization/application/production-records";

const bytes = new Uint8Array([1, 2, 3, 4]);
const sha256 = createHash("sha256").update(bytes).digest("hex");
const artifact = {
  id: "artifact-001",
  assetName: "Test asset",
  version: "V1",
  evidence: {
    files: [
      {
        id: "evidence-001",
        kind: "other" as const,
        fileName: "proof.pdf",
        mediaType: "application/pdf",
        byteLength: bytes.byteLength,
        sha256,
        storageKey: "proofs/proof.pdf",
        capturedAt: "2026-12-28T00:00:00.000Z",
      },
    ],
    sourceMaterials: [],
    generation: {},
    revisions: [],
    visualReview: { status: "not-reviewed" as const, findings: [] },
    rightsReview: { status: "not-reviewed" as const, evidenceReferences: [] },
  },
  brief: {} as ProductionArtifactRecord["brief"],
  provenance: { provider: "test", model: "test", prompt: "test" },
  engineering: {} as ProductionArtifactRecord["engineering"],
  quality: {} as ProductionArtifactRecord["quality"],
  file: { mediaType: "image/png", byteLength: 1, sha256, storageKey: "asset.png" },
  createdAt: "2026-12-28T00:00:00.000Z",
} satisfies ProductionArtifactRecord;

function reader(
  fileBytes: Uint8Array | undefined,
  record: ProductionArtifactRecord | null = artifact,
) {
  return {
    getArtifact: vi.fn(
      async (): Promise<ProductionArtifactRecord | undefined> => record ?? undefined,
    ),
    getEvidenceFile: vi.fn(async () => fileBytes),
  };
}

describe("verify production evidence", () => {
  it("verifies file bytes against manifest length and SHA-256", async () => {
    const repo = reader(bytes);
    await expect(verifyProductionEvidenceFiles(repo, artifact.id)).resolves.toEqual([
      {
        status: "verified",
        artifactId: artifact.id,
        fileId: "evidence-001",
        storageKey: "proofs/proof.pdf",
        expectedByteLength: 4,
        actualByteLength: 4,
        expectedSha256: sha256,
        actualSha256: sha256,
        issues: [],
      },
    ]);
  });

  it("reports missing evidence files", async () => {
    const repo = reader(undefined);
    const [result] = await verifyProductionEvidenceFiles(repo, artifact.id);
    expect(result).toMatchObject({ status: "missing", issues: ["file-missing"] });
  });

  it("reports checksum and byte-length mismatches", async () => {
    const repo = reader(new Uint8Array([9, 8]));
    const [result] = await verifyProductionEvidenceFiles(repo, artifact.id);
    expect(result).toMatchObject({
      status: "integrity-failed",
      actualByteLength: 2,
      issues: ["byte-length-mismatch", "sha256-mismatch"],
    });
  });

  it("reports a missing artifact", async () => {
    const repo = reader(undefined, null);
    await expect(verifyProductionEvidenceFiles(repo, "missing")).resolves.toEqual([
      { status: "artifact-not-found", artifactId: "missing" },
    ]);
    expect(repo.getEvidenceFile).not.toHaveBeenCalled();
  });

  it("returns an empty result when an artifact has no evidence files", async () => {
    const repo = reader(bytes, {
      ...artifact,
      evidence: { ...artifact.evidence, files: [] },
    });
    await expect(verifyProductionEvidenceFiles(repo, artifact.id)).resolves.toEqual([]);
    expect(repo.getEvidenceFile).not.toHaveBeenCalled();
  });
});
