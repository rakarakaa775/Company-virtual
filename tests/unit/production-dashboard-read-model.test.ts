import { describe, expect, it, vi } from "vitest";
import { getProductionDashboardSnapshot } from "../../modules/organization/application/production-dashboard-read-model";
import type {
  ProductionArtifactRecord,
  ProductionRunRecord,
} from "../../modules/organization/application/production-records";

const run = (
  id: string,
  status: ProductionRunRecord["status"],
  finishedAt: string,
): ProductionRunRecord => ({
  id,
  status,
  stages: [],
  startedAt: finishedAt,
  finishedAt,
});
const artifact = (id: string, createdAt: string): ProductionArtifactRecord => ({
  id,
  assetName: id,
  version: "V1",
  brief: {} as ProductionArtifactRecord["brief"],
  provenance: { provider: "test", model: "test", prompt: "test" },
  engineering: {
    status: "passed",
    checks: [],
    byteLength: 0,
    sha256: "0".repeat(64),
  } as ProductionArtifactRecord["engineering"],
  quality: { status: "passed" } as ProductionArtifactRecord["quality"],
  file: {
    mediaType: "image/png",
    byteLength: 0,
    sha256: "0".repeat(64),
    storageKey: `${id}.png`,
  },
  createdAt,
  evidence: {
    files: [],
    sourceMaterials: [],
    generation: {},
    revisions: [],
    visualReview: {
      status: "reviewed",
      reviewer: "Owner",
      reviewedAt: createdAt,
      findings: [],
    },
    rightsReview: {
      status: "cleared",
      reviewer: "Owner",
      reviewedAt: createdAt,
      notes: "Checked",
      evidenceReferences: ["external-proof"],
    },
  },
});

function makeRepository() {
  const runs = [
    run("run-old", "failed", "2026-12-27T00:00:00.000Z"),
    run("run-new", "completed", "2026-12-28T00:00:00.000Z"),
    run("run-cancelled", "cancelled", "2026-12-26T00:00:00.000Z"),
  ];
  const artifacts = [
    artifact("asset-old", "2026-12-27T00:00:00.000Z"),
    artifact("asset-new", "2026-12-28T00:00:00.000Z"),
  ];
  return {
    listRuns: vi.fn(async () => runs),
    listArtifacts: vi.fn(async () => artifacts),
    getArtifact: vi.fn(async (id: string) => artifacts.find((item) => item.id === id)),
    getApproval: vi.fn(async (id: string) => ({
      artifactId: id,
      status: "pending" as const,
    })),
    getEvidenceFile: vi.fn(async () => undefined),
  };
}

describe("production dashboard read model", () => {
  it("aggregates run and artifact statuses and sorts recent records", async () => {
    const repository = makeRepository();
    const snapshot = await getProductionDashboardSnapshot(repository, 1);
    expect(snapshot.runs).toMatchObject({
      total: 3,
      completed: 1,
      failed: 1,
      cancelled: 1,
    });
    expect(snapshot.runs.recent.map((item) => item.id)).toEqual(["run-new"]);
    expect(snapshot.artifacts).toMatchObject({
      total: 2,
      pendingApproval: 2,
      readyForOwnerReview: 2,
    });
    expect(snapshot.artifacts.recent.map((item) => item.artifact.id)).toEqual([
      "asset-new",
    ]);
    expect(repository.getArtifact).toHaveBeenCalledTimes(4);
  });

  it("returns empty aggregates and validates recent limit", async () => {
    const repository = makeRepository();
    repository.listRuns.mockResolvedValue([]);
    repository.listArtifacts.mockResolvedValue([]);
    await expect(getProductionDashboardSnapshot(repository)).resolves.toMatchObject({
      runs: { total: 0 },
      artifacts: { total: 0 },
    });
    await expect(getProductionDashboardSnapshot(repository, -1)).rejects.toThrow(
      "recentLimit must be a non-negative safe integer.",
    );
  });
});
