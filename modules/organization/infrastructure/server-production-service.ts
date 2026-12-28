import "server-only";

import { join } from "node:path";
import type {
  SkillExecutor,
  WorkflowOptions,
} from "../application/run-production-workflow";
import {
  runAndPersistProduction,
  type ProductionExecutionState,
} from "../application/run-and-persist-production";
import { LocalProductionRecordRepository } from "./local-production-record-repository";

export async function runLocalAssetProduction(
  executor: SkillExecutor<ProductionExecutionState>,
  options: WorkflowOptions,
) {
  const storageRoot = process.env.VENDRITH_ASSET_STORAGE_DIR;
  if (!storageRoot) {
    throw new Error("VENDRITH_ASSET_STORAGE_DIR must be configured on the server.");
  }

  const repository = new LocalProductionRecordRepository(
    join(storageRoot, "production"),
  );
  return runAndPersistProduction(repository, executor, options);
}

export async function getLocalProductionDashboardSnapshot(recentLimit = 10) {
  const storageRoot = process.env.VENDRITH_ASSET_STORAGE_DIR;
  if (!storageRoot) {
    throw new Error("VENDRITH_ASSET_STORAGE_DIR must be configured on the server.");
  }

  const { getProductionDashboardSnapshot } =
    await import("../application/production-dashboard-read-model");
  const repository = new LocalProductionRecordRepository(
    join(storageRoot, "production"),
  );
  return getProductionDashboardSnapshot(repository, recentLimit);
}
