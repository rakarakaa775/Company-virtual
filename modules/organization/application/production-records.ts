import { createHash } from "node:crypto";
import type { AssetEngineeringReport } from "./asset-engineering";
import type { GeneratedAsset } from "./asset-creation";
import type { AssetProductionBrief } from "./design-brief";
import type { AssetQualityReport } from "./quality-assurance";

export type ProductionRunRecord = {
  readonly id: string;
  readonly status:
    | "completed"
    | "failed"
    | "cancelled"
    | "timed-out"
    | "quality-failed"
    | "persistence-failed";
  readonly stages: readonly {
    readonly skillId: string;
    readonly status: "completed" | "failed" | "cancelled" | "timed-out";
    readonly error?: string;
  }[];
  readonly startedAt: string;
  readonly finishedAt: string;
  readonly artifactId?: string;
  readonly engineeringStatus?: AssetEngineeringReport["status"];
  readonly qualityStatus?: AssetQualityReport["status"];
};

export type ProductionEvidenceFile = {
  readonly id: string;
  readonly kind: "source-material" | "license-permission" | "other";
  readonly sourceMaterialId?: string;
  readonly fileName: string;
  readonly mediaType: string;
  readonly byteLength: number;
  readonly sha256: string;
  readonly storageKey: string;
  readonly capturedAt: string;
};

export type ProductionEvidence = {
  readonly files: readonly ProductionEvidenceFile[];
  readonly sourceMaterials: readonly {
    readonly id: string;
    readonly name: string;
    readonly source: string;
    readonly rightsStatus: "not-provided" | "claimed" | "verified" | "restricted";
    readonly license?: string;
    readonly evidenceReference?: string;
  }[];
  readonly generation: {
    readonly providerVersion?: string;
    readonly modelVersion?: string;
    readonly parameters?: Readonly<Record<string, string | number | boolean>>;
    readonly seed?: string | number;
    readonly requestId?: string;
    readonly termsReference?: string;
    readonly generatedAt?: string;
  };
  readonly revisions: readonly {
    readonly version: string;
    readonly parentArtifactId?: string;
    readonly changeSummary: string;
    readonly createdAt: string;
  }[];
  readonly visualReview: {
    readonly status: "not-reviewed" | "reviewed";
    readonly reviewer?: string;
    readonly reviewedAt?: string;
    readonly findings: readonly string[];
    readonly previewStorageKey?: string;
  };
  readonly rightsReview: {
    readonly status: "not-reviewed" | "pending" | "cleared" | "rejected";
    readonly reviewer?: string;
    readonly reviewedAt?: string;
    readonly notes?: string;
    readonly evidenceReferences: readonly string[];
  };
};

export function createEmptyProductionEvidence(): ProductionEvidence {
  return {
    files: [],
    sourceMaterials: [],
    generation: {},
    revisions: [],
    visualReview: { status: "not-reviewed", findings: [] },
    rightsReview: { status: "not-reviewed", evidenceReferences: [] },
  };
}

export function validateProductionEvidence(
  evidence: ProductionEvidence,
): readonly string[] {
  const issues: string[] = [];
  const hasText = (value: string | undefined) => Boolean(value?.trim());
  const hasTimestamp = (value: string | undefined) =>
    hasText(value) && !Number.isNaN(Date.parse(value!));

  const evidenceFileIds = new Set<string>();
  const evidenceStorageKeys = new Set<string>();
  for (const [index, file] of evidence.files.entries()) {
    const label = `Evidence file ${index + 1}`;
    if (
      !hasText(file.id) ||
      !hasText(file.fileName) ||
      !hasText(file.mediaType) ||
      !hasText(file.storageKey) ||
      !hasTimestamp(file.capturedAt) ||
      !Number.isSafeInteger(file.byteLength) ||
      file.byteLength < 0 ||
      !/^[a-f0-9]{64}$/.test(file.sha256)
    ) {
      issues.push(`${label} has incomplete or invalid file metadata.`);
    }
    if (evidenceFileIds.has(file.id)) issues.push(`${label} has a duplicate id.`);
    if (evidenceStorageKeys.has(file.storageKey)) {
      issues.push(`${label} has a duplicate storage key.`);
    }
    evidenceFileIds.add(file.id);
    evidenceStorageKeys.add(file.storageKey);
    if (
      file.sourceMaterialId &&
      !evidence.sourceMaterials.some((source) => source.id === file.sourceMaterialId)
    ) {
      issues.push(`${label} references an unknown source material.`);
    }
  }

  for (const [index, source] of evidence.sourceMaterials.entries()) {
    const label = `Source material ${index + 1}`;
    if (!hasText(source.id) || !hasText(source.name) || !hasText(source.source)) {
      issues.push(`${label} requires an id, name, and source.`);
    }
    if (source.rightsStatus === "claimed" && !hasText(source.license)) {
      issues.push(`${label} with claimed rights requires a license statement.`);
    }
    if (
      source.rightsStatus === "verified" &&
      (!hasText(source.license) || !hasText(source.evidenceReference))
    ) {
      issues.push(
        `${label} with verified rights requires a license and evidence reference.`,
      );
    }
  }

  for (const [index, revision] of evidence.revisions.entries()) {
    if (
      !hasText(revision.version) ||
      !hasText(revision.changeSummary) ||
      !hasTimestamp(revision.createdAt)
    ) {
      issues.push(
        `Revision ${index + 1} requires a version, change summary, and valid createdAt timestamp.`,
      );
    }
  }

  if (
    evidence.visualReview.status === "reviewed" &&
    (!hasText(evidence.visualReview.reviewer) ||
      !hasTimestamp(evidence.visualReview.reviewedAt))
  ) {
    issues.push(
      "A completed visual review requires a reviewer and valid reviewedAt timestamp.",
    );
  }

  if (
    evidence.rightsReview.status === "cleared" &&
    (!hasText(evidence.rightsReview.reviewer) ||
      !hasTimestamp(evidence.rightsReview.reviewedAt) ||
      !hasText(evidence.rightsReview.notes) ||
      evidence.rightsReview.evidenceReferences.length === 0)
  ) {
    issues.push(
      "A cleared rights review requires a reviewer, valid reviewedAt timestamp, notes, and evidence references.",
    );
  }

  if (
    evidence.rightsReview.status === "rejected" &&
    (!hasText(evidence.rightsReview.reviewer) ||
      !hasTimestamp(evidence.rightsReview.reviewedAt) ||
      !hasText(evidence.rightsReview.notes))
  ) {
    issues.push(
      "A rejected rights review requires a reviewer, valid reviewedAt timestamp, and notes.",
    );
  }

  return issues;
}

export type ProductionArtifactRecord = {
  readonly id: string;
  readonly evidence: ProductionEvidence;
  readonly assetName: string;
  readonly version: AssetProductionBrief["version"];
  readonly brief: AssetProductionBrief;
  readonly provenance: {
    readonly provider: string;
    readonly model: string;
    readonly prompt: string;
  };
  readonly engineering: AssetEngineeringReport;
  readonly quality: AssetQualityReport;
  readonly file: {
    readonly mediaType: string;
    readonly byteLength: number;
    readonly sha256: string;
    readonly storageKey: string;
  };
  readonly createdAt: string;
};

export type OwnerApproval = {
  readonly artifactId: string;
  readonly status: "pending" | "approved" | "rejected";
  readonly decidedAt?: string;
  readonly decisionNote?: string;
};

export interface ProductionRecordRepository {
  saveRun(record: ProductionRunRecord): Promise<void>;
  getRun(id: string): Promise<ProductionRunRecord | undefined>;
  listRuns(): Promise<readonly ProductionRunRecord[]>;
  saveArtifact(record: ProductionArtifactRecord): Promise<void>;
  getArtifact(id: string): Promise<ProductionArtifactRecord | undefined>;
  listArtifacts(): Promise<readonly ProductionArtifactRecord[]>;
  saveApproval(approval: OwnerApproval): Promise<void>;
  getApproval(artifactId: string): Promise<OwnerApproval | undefined>;
}

export function createProductionArtifactRecord(
  id: string,
  storageKey: string,
  asset: GeneratedAsset,
  brief: AssetProductionBrief,
  engineering: AssetEngineeringReport,
  quality: AssetQualityReport,
  createdAt = new Date().toISOString(),
  evidence: ProductionEvidence = createEmptyProductionEvidence(),
): ProductionArtifactRecord {
  if (!id.trim()) throw new Error("Artifact id is required.");
  if (!storageKey.trim()) throw new Error("Artifact storage key is required.");
  const evidenceIssues = validateProductionEvidence(evidence);
  if (evidenceIssues.length > 0) {
    throw new Error(`Invalid production evidence: ${evidenceIssues.join(" ")}`);
  }
  if (engineering.status !== "passed" || quality.status !== "passed") {
    throw new Error(
      "Only assets that pass engineering and QA can be recorded for approval.",
    );
  }
  const data = Buffer.from(asset.data);
  const sha256 = createHash("sha256").update(data).digest("hex");
  if (data.byteLength !== engineering.byteLength || sha256 !== engineering.sha256) {
    throw new Error("Asset bytes do not match the engineering integrity report.");
  }
  if (quality.engineering.sha256 !== engineering.sha256) {
    throw new Error("QA and engineering reports refer to different asset bytes.");
  }

  return {
    id,
    evidence,
    assetName: brief.assetName,
    version: brief.version,
    brief,
    provenance: {
      provider: asset.provider,
      model: asset.model,
      prompt: asset.prompt,
    },
    engineering,
    quality,
    file: {
      mediaType: asset.mediaType,
      byteLength: engineering.byteLength,
      sha256: engineering.sha256,
      storageKey,
    },
    createdAt,
  };
}

export function createPendingOwnerApproval(
  artifact: ProductionArtifactRecord,
): OwnerApproval {
  if (
    artifact.quality.status !== "passed" ||
    artifact.engineering.status !== "passed"
  ) {
    throw new Error("Owner approval requires passing engineering and QA reports.");
  }
  return { artifactId: artifact.id, status: "pending" };
}

export function decideOwnerApproval(
  approval: OwnerApproval,
  decision: "approved" | "rejected",
  note: string,
  decidedAt = new Date().toISOString(),
): OwnerApproval {
  if (approval.status !== "pending") {
    throw new Error("Only pending approvals can receive an owner decision.");
  }
  if (!note.trim()) throw new Error("An owner decision note is required.");
  return {
    artifactId: approval.artifactId,
    status: decision,
    decisionNote: note.trim(),
    decidedAt,
  };
}
