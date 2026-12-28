import { randomUUID } from "node:crypto";
import type { GeneratedAsset } from "./asset-creation";
import { engineerGeneratedAsset } from "./asset-engineering";
import type { AssetProductionBrief } from "./design-brief";
import { persistProductionArtifact } from "./persist-production-artifact";
import type { ProductionAssetRepository } from "./persist-production-artifact";
import type { ProductionEvidence } from "./production-records";
import { qualityAssureGeneratedAsset } from "./quality-assurance";
import {
  runProductionWorkflow,
  type SkillExecutor,
  type WorkflowOptions,
} from "./run-production-workflow";

export type ProductionExecutionState = {
  readonly id?: string;
  readonly storageKey?: string;
  readonly brief?: AssetProductionBrief;
  readonly asset?: GeneratedAsset;
  readonly createdAt?: string;
  readonly evidence?: ProductionEvidence;
};

export type RunAndPersistProductionResult = {
  readonly runId: string;
  readonly workflow: Awaited<
    ReturnType<typeof runProductionWorkflow<ProductionExecutionState>>
  >;
  readonly persistence?: Awaited<ReturnType<typeof persistProductionArtifact>>;
  readonly engineering?: Awaited<ReturnType<typeof engineerGeneratedAsset>>;
  readonly quality?: Awaited<ReturnType<typeof qualityAssureGeneratedAsset>>;
};

export async function runAndPersistProduction(
  repository: ProductionAssetRepository,
  executor: SkillExecutor<ProductionExecutionState>,
  options: WorkflowOptions,
): Promise<RunAndPersistProductionResult> {
  const runId = randomUUID();
  const startedAt = new Date().toISOString();
  const workflow = await runProductionWorkflow(executor, options);
  const stages = workflow.stages.map(({ skillId, status, error }) => ({
    skillId,
    status,
    ...(error ? { error } : {}),
  }));

  if (workflow.status !== "completed" || !workflow.output) {
    await repository.saveRun({
      id: runId,
      status: workflow.status,
      stages,
      startedAt,
      finishedAt: new Date().toISOString(),
    });
    return { runId, workflow };
  }

  const { id, storageKey, brief, asset, createdAt, evidence } = workflow.output;
  if (!id || !storageKey || !brief || !asset) {
    await repository.saveRun({
      id: runId,
      status: "failed",
      stages,
      startedAt,
      finishedAt: new Date().toISOString(),
    });
    throw new Error(
      "Completed production workflow did not provide an asset, brief, id, and storage key.",
    );
  }

  const engineering = await engineerGeneratedAsset(asset, brief);
  const quality = await qualityAssureGeneratedAsset(asset, brief);
  if (engineering.status !== "passed" || quality.status !== "passed") {
    await repository.saveRun({
      id: runId,
      status: "quality-failed",
      stages,
      startedAt,
      finishedAt: new Date().toISOString(),
      artifactId: id,
      engineeringStatus: engineering.status,
      qualityStatus: quality.status,
    });
    return { runId, workflow, engineering, quality };
  }

  try {
    const persistence = await persistProductionArtifact(repository, {
      id,
      storageKey,
      asset,
      brief,
      engineering,
      quality,
      createdAt,
      evidence,
    });
    await repository.saveRun({
      id: runId,
      status: "completed",
      stages,
      startedAt,
      finishedAt: new Date().toISOString(),
      artifactId: id,
      engineeringStatus: engineering.status,
      qualityStatus: quality.status,
    });
    return { runId, workflow, engineering, quality, persistence };
  } catch (error) {
    await repository.saveRun({
      id: runId,
      status: "persistence-failed",
      stages,
      startedAt,
      finishedAt: new Date().toISOString(),
      artifactId: id,
      engineeringStatus: engineering.status,
      qualityStatus: quality.status,
    });
    throw error;
  }
}
