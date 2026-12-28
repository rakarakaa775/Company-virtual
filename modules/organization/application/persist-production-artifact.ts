import { createHash } from "node:crypto";
import type { GeneratedAsset } from "./asset-creation";
import type { AssetEngineeringReport } from "./asset-engineering";
import type { AssetProductionBrief } from "./design-brief";
import {
  createPendingOwnerApproval,
  createProductionArtifactRecord,
  type OwnerApproval,
  type ProductionArtifactRecord,
  type ProductionEvidence,
  type ProductionEvidenceFile,
  type ProductionRecordRepository,
} from "./production-records";
import type { AssetQualityReport } from "./quality-assurance";

export interface ProductionAssetRepository extends ProductionRecordRepository {
  saveAsset(storageKey: string, data: Uint8Array): Promise<void>;
  savePreview(storageKey: string, data: Uint8Array): Promise<void>;
  saveEvidenceFile(storageKey: string, data: Uint8Array): Promise<void>;
}

export type PersistProductionArtifactInput = {
  readonly id: string;
  readonly storageKey: string;
  readonly asset: GeneratedAsset;
  readonly brief: AssetProductionBrief;
  readonly engineering: AssetEngineeringReport;
  readonly quality: AssetQualityReport;
  readonly createdAt?: string;
  readonly evidence?: ProductionEvidence;
  readonly preview?: {
    readonly storageKey: string;
    readonly data: Uint8Array;
  };
  readonly evidenceFiles?: readonly {
    readonly id: string;
    readonly kind: ProductionEvidenceFile["kind"];
    readonly sourceMaterialId?: string;
    readonly fileName: string;
    readonly mediaType: string;
    readonly storageKey: string;
    readonly data: Uint8Array;
    readonly capturedAt: string;
  }[];
};

export type PersistProductionArtifactResult = {
  readonly artifact: ProductionArtifactRecord;
  readonly approval: OwnerApproval;
};

export async function persistProductionArtifact(
  repository: ProductionAssetRepository,
  input: PersistProductionArtifactInput,
): Promise<PersistProductionArtifactResult> {
  const evidence = input.evidence ?? {
    sourceMaterials: [],
    generation: {},
    revisions: [],
    visualReview: { status: "not-reviewed" as const, findings: [] },
    rightsReview: { status: "not-reviewed" as const, evidenceReferences: [] },
    files: [],
  };
  const fileRecords: ProductionEvidenceFile[] = (input.evidenceFiles ?? []).map(
    (file) => {
      const data = Buffer.from(file.data);
      return {
        id: file.id,
        kind: file.kind,
        ...(file.sourceMaterialId ? { sourceMaterialId: file.sourceMaterialId } : {}),
        fileName: file.fileName,
        mediaType: file.mediaType,
        byteLength: data.byteLength,
        sha256: createHash("sha256").update(data).digest("hex"),
        storageKey: file.storageKey,
        capturedAt: file.capturedAt,
      };
    },
  );
  if (evidence.files.length > 0) {
    throw new Error("Evidence file metadata must be supplied with its binary bytes.");
  }
  const artifactEvidence: ProductionEvidence = {
    ...evidence,
    files: [...evidence.files, ...fileRecords],
  };
  const artifact = createProductionArtifactRecord(
    input.id,
    input.storageKey,
    input.asset,
    input.brief,
    input.engineering,
    input.quality,
    input.createdAt,
    artifactEvidence,
  );
  const approval = createPendingOwnerApproval(artifact);
  const previewStorageKey = input.evidence?.visualReview.previewStorageKey;
  if (previewStorageKey && !input.preview) {
    throw new Error("Preview storage key was provided without preview bytes.");
  }
  if (input.preview && previewStorageKey !== input.preview.storageKey) {
    throw new Error("Preview bytes must match the evidence preview storage key.");
  }

  await repository.saveAsset(input.storageKey, input.asset.data);
  for (const file of input.evidenceFiles ?? []) {
    await repository.saveEvidenceFile(file.storageKey, file.data);
  }
  if (input.preview) {
    await repository.savePreview(input.preview.storageKey, input.preview.data);
  }
  await repository.saveArtifact(artifact);
  await repository.saveApproval(approval);

  return { artifact, approval };
}
