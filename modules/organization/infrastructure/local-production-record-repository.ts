import { mkdir, readFile, readdir, rename, writeFile } from "node:fs/promises";
import { dirname, join, resolve, sep } from "node:path";
import type {
  OwnerApproval,
  ProductionArtifactRecord,
  ProductionRecordRepository,
  ProductionRunRecord,
} from "../application/production-records";

export class LocalProductionRecordRepository implements ProductionRecordRepository {
  constructor(private readonly rootDirectory: string) {}

  async saveRun(record: ProductionRunRecord): Promise<void> {
    await this.writeJson(join("runs", `${this.safeId(record.id)}.json`), record);
  }

  async getRun(id: string): Promise<ProductionRunRecord | undefined> {
    return this.readJson<ProductionRunRecord>(join("runs", `${this.safeId(id)}.json`));
  }

  async listRuns(): Promise<readonly ProductionRunRecord[]> {
    return this.readJsonDirectory<ProductionRunRecord>("runs");
  }

  async saveArtifact(record: ProductionArtifactRecord): Promise<void> {
    await this.writeJson(join("artifacts", `${this.safeId(record.id)}.json`), record);
  }

  async getArtifact(id: string): Promise<ProductionArtifactRecord | undefined> {
    return this.readJson<ProductionArtifactRecord>(
      join("artifacts", `${this.safeId(id)}.json`),
    );
  }

  async listArtifacts(): Promise<readonly ProductionArtifactRecord[]> {
    return this.readJsonDirectory<ProductionArtifactRecord>("artifacts");
  }

  async saveApproval(approval: OwnerApproval): Promise<void> {
    await this.writeJson(
      join("approvals", `${this.safeId(approval.artifactId)}.json`),
      approval,
    );
  }

  async getApproval(artifactId: string): Promise<OwnerApproval | undefined> {
    return this.readJson<OwnerApproval>(
      join("approvals", `${this.safeId(artifactId)}.json`),
    );
  }

  async saveAsset(storageKey: string, data: Uint8Array): Promise<void> {
    const destination = this.resolveStoragePath(
      storageKey,
      join(this.rootDirectory, "assets"),
    );
    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, data);
  }

  async getAsset(storageKey: string): Promise<Uint8Array | undefined> {
    const destination = this.resolveStoragePath(
      storageKey,
      join(this.rootDirectory, "assets"),
    );
    try {
      return new Uint8Array(await readFile(destination));
    } catch (error) {
      if (isMissingFile(error)) return undefined;
      throw error;
    }
  }

  async savePreview(storageKey: string, data: Uint8Array): Promise<void> {
    const destination = this.resolveStoragePath(
      storageKey,
      join(this.rootDirectory, "previews"),
    );
    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, data);
  }

  async saveEvidenceFile(storageKey: string, data: Uint8Array): Promise<void> {
    const destination = this.resolveStoragePath(
      storageKey,
      join(this.rootDirectory, "evidence"),
    );
    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, data);
  }

  async getEvidenceFile(storageKey: string): Promise<Uint8Array | undefined> {
    const destination = this.resolveStoragePath(
      storageKey,
      join(this.rootDirectory, "evidence"),
    );
    try {
      return new Uint8Array(await readFile(destination));
    } catch (error) {
      if (isMissingFile(error)) return undefined;
      throw error;
    }
  }

  async getPreview(storageKey: string): Promise<Uint8Array | undefined> {
    const destination = this.resolveStoragePath(
      storageKey,
      join(this.rootDirectory, "previews"),
    );
    try {
      return new Uint8Array(await readFile(destination));
    } catch (error) {
      if (isMissingFile(error)) return undefined;
      throw error;
    }
  }

  private async writeJson(relativePath: string, value: unknown): Promise<void> {
    const destination = this.resolveStoragePath(relativePath);
    await mkdir(dirname(destination), { recursive: true });
    const temporary = `${destination}.${process.pid}.tmp`;
    await writeFile(temporary, JSON.stringify(value, null, 2), "utf8");
    await rename(temporary, destination);
  }

  private async readJsonDirectory<T>(directory: string): Promise<readonly T[]> {
    let entries: string[];
    try {
      entries = await readdir(this.resolveStoragePath(directory));
    } catch (error) {
      if (isMissingFile(error)) return [];
      throw error;
    }
    const files = entries.filter((entry) => /^[a-zA-Z0-9_-]+\.json$/.test(entry));
    const records: T[] = [];
    for (const file of files) {
      const record = await this.readJson<T>(join(directory, file));
      if (record !== undefined) records.push(record);
    }
    return records;
  }

  private async readJson<T>(relativePath: string): Promise<T | undefined> {
    try {
      return JSON.parse(
        await readFile(this.resolveStoragePath(relativePath), "utf8"),
      ) as T;
    } catch (error) {
      if (isMissingFile(error)) return undefined;
      throw error;
    }
  }

  private safeId(id: string): string {
    if (!/^[a-zA-Z0-9_-]+$/.test(id)) {
      throw new Error(
        "Storage identifiers may contain only letters, numbers, _ and -.",
      );
    }
    return id;
  }

  private resolveStoragePath(
    relativePath: string,
    baseDirectory = this.rootDirectory,
  ): string {
    const root = resolve(baseDirectory);
    const destination = resolve(root, relativePath);
    if (destination !== root && !destination.startsWith(`${root}${sep}`)) {
      throw new Error("Storage path escapes the configured root directory.");
    }
    return destination;
  }
}

function isMissingFile(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "ENOENT"
  );
}
