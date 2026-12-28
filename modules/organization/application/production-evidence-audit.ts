import type { OwnerApproval, ProductionArtifactRecord } from "./production-records";
import {
  verifyProductionEvidenceFiles,
  type ProductionEvidenceIntegrityResult,
} from "./verify-production-evidence";

export type ProductionEvidenceAuditReader = {
  getArtifact(id: string): Promise<ProductionArtifactRecord | undefined>;
  getApproval(artifactId: string): Promise<OwnerApproval | undefined>;
  getEvidenceFile(storageKey: string): Promise<Uint8Array | undefined>;
};

export type ProductionEvidenceAuditReport = {
  readonly artifactId: string;
  readonly status:
    | "artifact-not-found"
    | "blocked"
    | "ready-for-owner-review"
    | "owner-approved"
    | "owner-rejected";
  readonly engineering: "passed" | "failed";
  readonly quality: "passed" | "failed";
  readonly visualReview: "reviewed" | "not-reviewed";
  readonly rightsReview: "not-reviewed" | "pending" | "cleared" | "rejected";
  readonly sourceRights: {
    readonly total: number;
    readonly verified: number;
    readonly claimed: number;
    readonly restricted: number;
    readonly notProvided: number;
  };
  readonly evidenceIntegrity: {
    readonly total: number;
    readonly verified: number;
    readonly missing: number;
    readonly failed: number;
    readonly results: readonly ProductionEvidenceIntegrityResult[];
  };
  readonly ownerApproval: OwnerApproval["status"] | "not-recorded";
  readonly findings: readonly string[];
};

export async function auditProductionEvidence(
  repository: ProductionEvidenceAuditReader,
  artifactId: string,
): Promise<ProductionEvidenceAuditReport> {
  const artifact = await repository.getArtifact(artifactId);
  if (!artifact) {
    return {
      artifactId,
      status: "artifact-not-found",
      engineering: "failed",
      quality: "failed",
      visualReview: "not-reviewed",
      rightsReview: "not-reviewed",
      sourceRights: {
        total: 0,
        verified: 0,
        claimed: 0,
        restricted: 0,
        notProvided: 0,
      },
      evidenceIntegrity: { total: 0, verified: 0, missing: 0, failed: 0, results: [] },
      ownerApproval: "not-recorded",
      findings: ["Artifact record was not found."],
    };
  }

  const [approval, integrityResults] = await Promise.all([
    repository.getApproval(artifactId),
    verifyProductionEvidenceFiles(repository, artifactId),
  ]);
  const sources = artifact.evidence.sourceMaterials;
  const integrity = {
    total: integrityResults.length,
    verified: integrityResults.filter((result) => result.status === "verified").length,
    missing: integrityResults.filter((result) => result.status === "missing").length,
    failed: integrityResults.filter((result) => result.status === "integrity-failed")
      .length,
    results: integrityResults,
  };
  const sourceRights = {
    total: sources.length,
    verified: sources.filter((source) => source.rightsStatus === "verified").length,
    claimed: sources.filter((source) => source.rightsStatus === "claimed").length,
    restricted: sources.filter((source) => source.rightsStatus === "restricted").length,
    notProvided: sources.filter((source) => source.rightsStatus === "not-provided")
      .length,
  };
  const findings: string[] = [];
  if (artifact.engineering.status !== "passed")
    findings.push("Asset Engineering did not pass.");
  if (artifact.quality.status !== "passed")
    findings.push("Quality Assurance did not pass.");
  if (artifact.evidence.visualReview.status !== "reviewed")
    findings.push("Visual review has not been recorded.");
  if (artifact.evidence.rightsReview.status !== "cleared")
    findings.push("Rights review is not cleared.");
  if (sourceRights.claimed > 0)
    findings.push(
      `${sourceRights.claimed} source material(s) have claimed, not verified, rights.`,
    );
  if (sourceRights.restricted > 0)
    findings.push(
      `${sourceRights.restricted} source material(s) are marked restricted.`,
    );
  if (sourceRights.notProvided > 0)
    findings.push(
      `${sourceRights.notProvided} source material(s) have no provided rights status.`,
    );
  if (integrity.missing > 0)
    findings.push(`${integrity.missing} evidence file(s) are missing.`);
  if (integrity.failed > 0)
    findings.push(
      `${integrity.failed} evidence file(s) failed integrity verification.`,
    );
  if (!approval) findings.push("Owner approval has not been recorded.");
  else if (approval.status === "pending") findings.push("Owner approval is pending.");
  else if (approval.status === "rejected")
    findings.push("Owner approval was rejected.");

  const blocked =
    artifact.engineering.status !== "passed" ||
    artifact.quality.status !== "passed" ||
    artifact.evidence.visualReview.status !== "reviewed" ||
    artifact.evidence.rightsReview.status !== "cleared" ||
    sourceRights.claimed > 0 ||
    sourceRights.restricted > 0 ||
    sourceRights.notProvided > 0 ||
    integrity.missing > 0 ||
    integrity.failed > 0;
  const status =
    approval?.status === "rejected"
      ? "owner-rejected"
      : blocked
        ? "blocked"
        : approval?.status === "approved"
          ? "owner-approved"
          : "ready-for-owner-review";

  return {
    artifactId,
    status,
    engineering: artifact.engineering.status,
    quality: artifact.quality.status,
    visualReview: artifact.evidence.visualReview.status,
    rightsReview: artifact.evidence.rightsReview.status,
    sourceRights,
    evidenceIntegrity: integrity,
    ownerApproval: approval?.status ?? "not-recorded",
    findings,
  };
}
