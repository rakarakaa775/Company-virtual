import type {
  ProductionArtifactRecord,
  ProductionRunRecord,
} from "./production-records";
import {
  auditProductionEvidence,
  type ProductionEvidenceAuditReport,
} from "./production-evidence-audit";

export type ProductionDashboardReader = {
  listRuns(): Promise<readonly ProductionRunRecord[]>;
  listArtifacts(): Promise<readonly ProductionArtifactRecord[]>;
  getArtifact: Parameters<typeof auditProductionEvidence>[0]["getArtifact"];
  getApproval: Parameters<typeof auditProductionEvidence>[0]["getApproval"];
  getEvidenceFile: Parameters<typeof auditProductionEvidence>[0]["getEvidenceFile"];
};

export type ProductionDashboardSnapshot = {
  readonly runs: {
    readonly total: number;
    readonly completed: number;
    readonly failed: number;
    readonly cancelled: number;
    readonly timedOut: number;
    readonly qualityFailed: number;
    readonly persistenceFailed: number;
    readonly recent: readonly ProductionRunRecord[];
  };
  readonly artifacts: {
    readonly total: number;
    readonly pendingApproval: number;
    readonly approved: number;
    readonly rejected: number;
    readonly blocked: number;
    readonly readyForOwnerReview: number;
    readonly recent: readonly {
      readonly artifact: ProductionArtifactRecord;
      readonly audit: ProductionEvidenceAuditReport;
    }[];
  };
};

export async function getProductionDashboardSnapshot(
  repository: ProductionDashboardReader,
  recentLimit = 10,
): Promise<ProductionDashboardSnapshot> {
  if (!Number.isSafeInteger(recentLimit) || recentLimit < 0) {
    throw new Error("recentLimit must be a non-negative safe integer.");
  }

  const [runs, artifacts] = await Promise.all([
    repository.listRuns(),
    repository.listArtifacts(),
  ]);
  const recentRuns = [...runs].sort(
    (a, b) => Date.parse(b.finishedAt) - Date.parse(a.finishedAt),
  );
  const audits = await Promise.all(
    artifacts.map(async (artifact) => ({
      artifact,
      audit: await auditProductionEvidence(repository, artifact.id),
    })),
  );
  const recentArtifacts = audits.sort(
    (a, b) => Date.parse(b.artifact.createdAt) - Date.parse(a.artifact.createdAt),
  );

  return {
    runs: {
      total: runs.length,
      completed: runs.filter((run) => run.status === "completed").length,
      failed: runs.filter((run) => run.status === "failed").length,
      cancelled: runs.filter((run) => run.status === "cancelled").length,
      timedOut: runs.filter((run) => run.status === "timed-out").length,
      qualityFailed: runs.filter((run) => run.status === "quality-failed").length,
      persistenceFailed: runs.filter((run) => run.status === "persistence-failed")
        .length,
      recent: recentRuns.slice(0, recentLimit),
    },
    artifacts: {
      total: audits.length,
      pendingApproval: audits.filter((item) => item.audit.ownerApproval === "pending")
        .length,
      approved: audits.filter((item) => item.audit.status === "owner-approved").length,
      rejected: audits.filter((item) => item.audit.status === "owner-rejected").length,
      blocked: audits.filter((item) => item.audit.status === "blocked").length,
      readyForOwnerReview: audits.filter(
        (item) => item.audit.status === "ready-for-owner-review",
      ).length,
      recent: recentArtifacts.slice(0, recentLimit),
    },
  };
}
