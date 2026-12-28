import { createHash } from "node:crypto";
import type { ProductionArtifactRecord } from "./production-records";

export type ProductionEvidenceReader = {
  getArtifact(id: string): Promise<ProductionArtifactRecord | undefined>;
  getEvidenceFile(storageKey: string): Promise<Uint8Array | undefined>;
};

export type ProductionEvidenceIntegrityResult =
  | { readonly status: "artifact-not-found"; readonly artifactId: string }
  | {
      readonly status: "verified" | "missing" | "integrity-failed";
      readonly artifactId: string;
      readonly fileId: string;
      readonly storageKey: string;
      readonly expectedByteLength: number;
      readonly actualByteLength?: number;
      readonly expectedSha256: string;
      readonly actualSha256?: string;
      readonly issues: readonly (
        "byte-length-mismatch" | "sha256-mismatch" | "file-missing"
      )[];
    };

export async function verifyProductionEvidenceFiles(
  repository: ProductionEvidenceReader,
  artifactId: string,
): Promise<readonly ProductionEvidenceIntegrityResult[]> {
  const artifact = await repository.getArtifact(artifactId);
  if (!artifact) return [{ status: "artifact-not-found", artifactId }];

  const results: ProductionEvidenceIntegrityResult[] = [];
  for (const file of artifact.evidence.files) {
    const bytes = await repository.getEvidenceFile(file.storageKey);
    if (!bytes) {
      results.push({
        status: "missing",
        artifactId,
        fileId: file.id,
        storageKey: file.storageKey,
        expectedByteLength: file.byteLength,
        expectedSha256: file.sha256,
        issues: ["file-missing"],
      });
      continue;
    }

    const actualSha256 = createHash("sha256").update(bytes).digest("hex");
    const issues: ("byte-length-mismatch" | "sha256-mismatch")[] = [];
    if (bytes.byteLength !== file.byteLength) issues.push("byte-length-mismatch");
    if (actualSha256 !== file.sha256) issues.push("sha256-mismatch");

    results.push({
      status: issues.length === 0 ? "verified" : "integrity-failed",
      artifactId,
      fileId: file.id,
      storageKey: file.storageKey,
      expectedByteLength: file.byteLength,
      actualByteLength: bytes.byteLength,
      expectedSha256: file.sha256,
      actualSha256,
      issues,
    });
  }
  return results;
}
