import { describe, expect, it } from "vitest";
import type { AssetEngineeringReport } from "../../modules/organization/application/asset-engineering";
import type { GeneratedAsset } from "../../modules/organization/application/asset-creation";
import { createAssetProductionBrief } from "../../modules/organization/application/design-brief";
import {
  createPendingOwnerApproval,
  createProductionArtifactRecord,
  decideOwnerApproval,
  validateProductionEvidence,
} from "../../modules/organization/application/production-records";
import type { AssetQualityReport } from "../../modules/organization/application/quality-assurance";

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
const asset: GeneratedAsset = {
  data: new Uint8Array([1]),
  mediaType: "image/png",
  provider: "provider",
  model: "model",
  prompt: "generation prompt",
};

function record() {
  return createProductionArtifactRecord(
    "artifact-001",
    "assets/artifact-001.png",
    asset,
    brief,
    engineering,
    quality,
    "2026-12-28T00:00:00.000Z",
  );
}

describe("production records and owner approval", () => {
  it("captures brief, provenance, QA, engineering, and file integrity metadata", () => {
    const result = record();
    expect(result.provenance).toEqual({
      provider: "provider",
      model: "model",
      prompt: "generation prompt",
    });
    expect(result.file).toMatchObject({
      mediaType: "image/png",
      byteLength: 1,
      sha256: "4bf5122f344554c53bde2ebb8cd2b7e3d1600ad631c385a5d7cce23c7785459a",
      storageKey: "assets/artifact-001.png",
    });
  });

  it("stores structured evidence and leaves missing evidence explicitly unreviewed", () => {
    const result = record();
    expect(result.evidence).toEqual({
      files: [],
      sourceMaterials: [],
      generation: {},
      revisions: [],
      visualReview: { status: "not-reviewed", findings: [] },
      rightsReview: { status: "not-reviewed", evidenceReferences: [] },
    });

    const evidence = {
      files: [],
      sourceMaterials: [
        {
          id: "source-01",
          name: "Reference sketch",
          source: "user-upload",
          rightsStatus: "claimed" as const,
          license: "User supplied; confirmation pending",
        },
      ],
      generation: {
        providerVersion: "provider-build-7",
        modelVersion: "model-rev-2",
        parameters: { steps: 24, guidance: 6.5 },
        seed: 1234,
        requestId: "request-abc",
        termsReference: "provider-terms-2026-12",
        generatedAt: "2026-12-28T00:30:00.000Z",
      },
      revisions: [
        {
          version: "V2",
          parentArtifactId: "artifact-001",
          changeSummary: "Added surface detail.",
          createdAt: "2026-12-28T00:40:00.000Z",
        },
      ],
      visualReview: {
        status: "reviewed" as const,
        reviewer: "owner",
        reviewedAt: "2026-12-28T00:45:00.000Z",
        findings: ["Palette consistency passed."],
        previewStorageKey: "previews/artifact-001.png",
      },
      rightsReview: {
        status: "pending" as const,
        notes: "Waiting for source license confirmation.",
        evidenceReferences: ["docs/source-rights.md"],
      },
    };
    expect(
      createProductionArtifactRecord(
        "artifact-001",
        "assets/artifact-001.png",
        asset,
        brief,
        engineering,
        quality,
        "2026-12-28T00:00:00.000Z",
        evidence,
      ).evidence,
    ).toEqual(evidence);
  });

  it("validates evidence claims and completed review decisions", () => {
    const invalidEvidence = {
      files: [],
      sourceMaterials: [
        {
          id: "source-verified",
          name: "Reference image",
          source: "external",
          rightsStatus: "verified" as const,
          license: "CC BY 4.0",
        },
      ],
      generation: {},
      revisions: [{ version: "V2", changeSummary: "Updated", createdAt: "not-a-date" }],
      visualReview: { status: "reviewed" as const, findings: [] },
      rightsReview: {
        status: "cleared" as const,
        notes: "Approved",
        evidenceReferences: [],
      },
    };

    expect(validateProductionEvidence(invalidEvidence)).toEqual([
      "Source material 1 with verified rights requires a license and evidence reference.",
      "Revision 1 requires a version, change summary, and valid createdAt timestamp.",
      "A completed visual review requires a reviewer and valid reviewedAt timestamp.",
      "A cleared rights review requires a reviewer, valid reviewedAt timestamp, notes, and evidence references.",
    ]);
    expect(() =>
      createProductionArtifactRecord(
        "artifact-invalid-evidence",
        "assets/invalid.png",
        asset,
        brief,
        engineering,
        quality,
        "2026-12-28T00:00:00.000Z",
        invalidEvidence,
      ),
    ).toThrow("Invalid production evidence:");
  });

  it("accepts complete verified source and cleared rights evidence", () => {
    const evidence = {
      files: [],
      sourceMaterials: [
        {
          id: "source-verified",
          name: "Reference image",
          source: "user-upload",
          rightsStatus: "verified" as const,
          license: "CC BY 4.0",
          evidenceReference: "rights/source-verified.pdf",
        },
      ],
      generation: {},
      revisions: [],
      visualReview: {
        status: "reviewed" as const,
        reviewer: "owner",
        reviewedAt: "2026-12-28T00:45:00.000Z",
        findings: [],
      },
      rightsReview: {
        status: "cleared" as const,
        reviewer: "rights-reviewer",
        reviewedAt: "2026-12-28T00:50:00.000Z",
        notes: "Evidence checked.",
        evidenceReferences: ["rights/source-verified.pdf"],
      },
    };
    expect(validateProductionEvidence(evidence)).toEqual([]);
  });

  it("rejects asset bytes that do not match the engineering checksum", () => {
    expect(() =>
      createProductionArtifactRecord(
        "artifact-001",
        "assets/artifact-001.png",
        { ...asset, data: new Uint8Array([2]) },
        brief,
        engineering,
        quality,
      ),
    ).toThrow("Asset bytes do not match the engineering integrity report.");
  });

  it("does not create an approval record for failed QA", () => {
    expect(() =>
      createProductionArtifactRecord(
        "artifact-001",
        "assets/artifact-001.png",
        asset,
        brief,
        engineering,
        { ...quality, status: "failed" },
      ),
    ).toThrow("Only assets that pass engineering and QA can be recorded for approval.");
  });

  it("creates pending approval and records an explicit owner decision", () => {
    const pending = createPendingOwnerApproval(record());
    expect(pending).toEqual({ artifactId: "artifact-001", status: "pending" });
    expect(
      decideOwnerApproval(
        pending,
        "approved",
        "Reviewed and accepted.",
        "2026-12-28T01:00:00.000Z",
      ),
    ).toEqual({
      artifactId: "artifact-001",
      status: "approved",
      decisionNote: "Reviewed and accepted.",
      decidedAt: "2026-12-28T01:00:00.000Z",
    });
  });

  it("requires a note and prevents changing a completed decision", () => {
    const pending = createPendingOwnerApproval(record());
    expect(() => decideOwnerApproval(pending, "rejected", "   ")).toThrow(
      "An owner decision note is required.",
    );
    const rejected = decideOwnerApproval(pending, "rejected", "Needs revision.");
    expect(() => decideOwnerApproval(rejected, "approved", "Changed mind.")).toThrow(
      "Only pending approvals can receive an owner decision.",
    );
  });
});
