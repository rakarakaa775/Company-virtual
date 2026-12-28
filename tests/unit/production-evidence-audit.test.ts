import { createHash } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { auditProductionEvidence } from "../../modules/organization/application/production-evidence-audit";
import type {
  OwnerApproval,
  ProductionArtifactRecord,
} from "../../modules/organization/application/production-records";

const bytes = new Uint8Array([1, 2, 3]);
const sha256 = createHash("sha256").update(bytes).digest("hex");
const artifact = {
  id: "asset-001",
  assetName: "Grass",
  version: "V1",
  evidence: {
    files: [
      {
        id: "proof-1",
        kind: "license-permission" as const,
        fileName: "permission.pdf",
        mediaType: "application/pdf",
        byteLength: 3,
        sha256,
        storageKey: "permission.pdf",
        capturedAt: "2026-12-28T00:00:00.000Z",
      },
    ],
    sourceMaterials: [
      {
        id: "src-1",
        name: "Original source",
        source: "User supplied",
        rightsStatus: "verified" as const,
        license: "CC BY 4.0",
        evidenceReference: "proof-1",
      },
    ],
    generation: {},
    revisions: [],
    visualReview: {
      status: "reviewed" as const,
      reviewer: "Owner",
      reviewedAt: "2026-12-28T00:00:00.000Z",
      findings: [],
    },
    rightsReview: {
      status: "cleared" as const,
      reviewer: "Owner",
      reviewedAt: "2026-12-28T00:00:00.000Z",
      notes: "Evidence checked",
      evidenceReferences: ["proof-1"],
    },
  },
  brief: {} as ProductionArtifactRecord["brief"],
  provenance: { provider: "test", model: "test", prompt: "test" },
  engineering: { status: "passed" },
  quality: { status: "passed" },
  file: { mediaType: "image/png", byteLength: 3, sha256, storageKey: "asset.png" },
  createdAt: "2026-12-28T00:00:00.000Z",
} as unknown as ProductionArtifactRecord;

function repository(
  record: ProductionArtifactRecord | undefined,
  approval?: OwnerApproval,
  fileBytes: Uint8Array | null = bytes,
) {
  return {
    getArtifact: vi.fn(async () => record),
    getApproval: vi.fn(async () => approval),
    getEvidenceFile: vi.fn(
      async (): Promise<Uint8Array | undefined> => fileBytes ?? undefined,
    ),
  };
}

describe("production evidence audit", () => {
  it("reports a complete artifact ready for owner review", async () => {
    const repo = repository(artifact);
    const report = await auditProductionEvidence(repo, artifact.id);
    expect(report.status).toBe("ready-for-owner-review");
    expect(report.sourceRights.verified).toBe(1);
    expect(report.evidenceIntegrity.verified).toBe(1);
    expect(report.ownerApproval).toBe("not-recorded");
  });

  it("blocks incomplete rights and missing evidence", async () => {
    const incompleteArtifact = {
      ...artifact,
      evidence: {
        ...artifact.evidence,
        files: [{ ...artifact.evidence.files[0], sha256: "0".repeat(64) }],
        sourceMaterials: [
          { ...artifact.evidence.sourceMaterials[0], rightsStatus: "claimed" },
        ],
        rightsReview: { status: "pending", evidenceReferences: [] },
      },
    } as unknown as ProductionArtifactRecord;
    const missingRepo = repository(incompleteArtifact, undefined, null);
    const report = await auditProductionEvidence(missingRepo, artifact.id);
    expect(report.status).toBe("blocked");
    expect(report.sourceRights.claimed).toBe(1);
    expect(report.evidenceIntegrity.missing).toBe(1);
    expect(report.findings).toContain("Rights review is not cleared.");
  });

  it("reflects explicit owner decisions without rewriting them", async () => {
    const approval: OwnerApproval = {
      artifactId: artifact.id,
      status: "approved",
      decidedAt: "2026-12-28T00:00:00.000Z",
      decisionNote: "Approved",
    };
    const repo = repository(artifact, approval);
    const report = await auditProductionEvidence(repo, artifact.id);
    expect(report.status).toBe("owner-approved");
    expect(report.ownerApproval).toBe("approved");
    expect(repo.getApproval).toHaveBeenCalledWith(artifact.id);
  });

  it("reports missing artifacts", async () => {
    const report = await auditProductionEvidence(repository(undefined), "missing");
    expect(report.status).toBe("artifact-not-found");
    expect(report.findings).toEqual(["Artifact record was not found."]);
  });
});
