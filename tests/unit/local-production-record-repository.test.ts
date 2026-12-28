import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { LocalProductionRecordRepository } from "../../modules/organization/infrastructure/local-production-record-repository";
import type { ProductionArtifactRecord } from "../../modules/organization/application/production-records";

let root: string;
let repository: LocalProductionRecordRepository;

afterEach(async () => {
  if (root) await rm(root, { recursive: true, force: true });
});

async function setup() {
  root = await mkdtemp(join(tmpdir(), "company-virtual-"));
  repository = new LocalProductionRecordRepository(root);
}

const artifact: ProductionArtifactRecord = {
  id: "asset-001",
  assetName: "Grass Base",
  version: "V1",
  evidence: {
    files: [],
    sourceMaterials: [],
    generation: {},
    revisions: [],
    visualReview: { status: "not-reviewed", findings: [] },
    rightsReview: { status: "not-reviewed", evidenceReferences: [] },
  },
  brief: {} as ProductionArtifactRecord["brief"],
  provenance: { provider: "test", model: "test-model", prompt: "test" },
  engineering: {} as ProductionArtifactRecord["engineering"],
  quality: {} as ProductionArtifactRecord["quality"],
  file: {
    mediaType: "image/png",
    byteLength: 3,
    sha256: "abc",
    storageKey: "asset-001.png",
  },
  createdAt: "2026-12-28T00:00:00.000Z",
};

describe("local production record repository", () => {
  it("persists run, artifact and approval records across repository instances", async () => {
    await setup();
    const run = {
      id: "run-001",
      status: "failed" as const,
      stages: [
        {
          skillId: "asset-creation",
          status: "failed" as const,
          error: "provider error",
        },
      ],
      startedAt: "2026-12-28T00:00:00.000Z",
      finishedAt: "2026-12-28T00:00:01.000Z",
    };
    await repository.saveRun(run);
    await repository.saveArtifact(artifact);
    await repository.saveApproval({ artifactId: artifact.id, status: "pending" });

    const reopened = new LocalProductionRecordRepository(root);
    await expect(reopened.getRun("run-001")).resolves.toEqual(run);
    await expect(reopened.getArtifact(artifact.id)).resolves.toEqual(artifact);
    await expect(reopened.getApproval(artifact.id)).resolves.toEqual({
      artifactId: artifact.id,
      status: "pending",
    });
  });

  it("stores and retrieves the original asset bytes", async () => {
    await setup();
    const bytes = new Uint8Array([1, 2, 3]);
    await repository.saveAsset("terrain/grass/asset-001.png", bytes);
    await expect(repository.getAsset("terrain/grass/asset-001.png")).resolves.toEqual(
      bytes,
    );
  });

  it("stores and retrieves preview bytes separately from production assets", async () => {
    await setup();
    const preview = new Uint8Array([9, 8, 7, 6]);
    await repository.savePreview("grass/asset-001-preview.png", preview);
    await expect(
      new LocalProductionRecordRepository(root).getPreview(
        "grass/asset-001-preview.png",
      ),
    ).resolves.toEqual(preview);
  });

  it("stores and retrieves source and rights evidence bytes separately", async () => {
    await setup();
    const evidence = new Uint8Array([4, 5, 6, 7]);
    await repository.saveEvidenceFile("sources/reference.png", evidence);
    await expect(
      new LocalProductionRecordRepository(root).getEvidenceFile(
        "sources/reference.png",
      ),
    ).resolves.toEqual(evidence);
  });

  it("returns undefined for missing records and assets", async () => {
    await setup();
    await expect(repository.getRun("missing")).resolves.toBeUndefined();
    await expect(repository.getArtifact("missing")).resolves.toBeUndefined();
    await expect(repository.getApproval("missing")).resolves.toBeUndefined();
    await expect(repository.getAsset("missing.png")).resolves.toBeUndefined();
    await expect(repository.getPreview("missing.png")).resolves.toBeUndefined();
    await expect(repository.getEvidenceFile("missing.pdf")).resolves.toBeUndefined();
  });

  it("rejects unsafe identifiers and storage paths", async () => {
    await setup();
    await expect(repository.getArtifact("../escape")).rejects.toThrow(
      "Storage identifiers may contain only letters, numbers, _ and -.",
    );
    await expect(
      repository.saveAsset("../escape.png", new Uint8Array([1])),
    ).rejects.toThrow("Storage path escapes the configured root directory.");
    await expect(
      repository.savePreview("../escape.png", new Uint8Array([1])),
    ).rejects.toThrow("Storage path escapes the configured root directory.");
    await expect(
      repository.saveEvidenceFile("../escape.pdf", new Uint8Array([1])),
    ).rejects.toThrow("Storage path escapes the configured root directory.");
  });
});

describe("local production record listing", () => {
  it("lists stored runs and artifacts without exposing other files", async () => {
    await setup();
    const run = {
      id: "run-002",
      status: "completed" as const,
      stages: [],
      startedAt: "2026-12-28T00:00:00.000Z",
      finishedAt: "2026-12-28T00:00:01.000Z",
    };
    await repository.saveRun(run);
    await repository.saveArtifact(artifact);
    await repository.saveAsset("not-a-record.json", new Uint8Array([1]));
    await expect(repository.listRuns()).resolves.toEqual([run]);
    await expect(repository.listArtifacts()).resolves.toEqual([artifact]);
  });

  it("returns empty lists when record directories do not exist", async () => {
    await setup();
    await expect(repository.listRuns()).resolves.toEqual([]);
    await expect(repository.listArtifacts()).resolves.toEqual([]);
  });
});
