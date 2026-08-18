import type {
  OfflineEvidenceRecord,
  OfflineComplianceResponseRecord,
  OfflineComplianceTemplateRecord,
  OfflineInspectionDraft,
  OfflineMigrationRecord,
  OfflineQueueEntry,
  OfflineStorageAdapter,
} from './OfflineStorageAdapter';
import { LOCAL_DB_SCHEMA_VERSION } from './offlineMigrations';

const PREFIX = 'epa_offline_sqlite_adapter_v1';

const readJson = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

const writeJson = (key: string, value: unknown) => {
  localStorage.setItem(key, JSON.stringify(value));
};

export class BrowserOfflineStorage implements OfflineStorageAdapter {
  async initialize() {
    await this.setSchemaVersion(LOCAL_DB_SCHEMA_VERSION);
  }

  async getSchemaVersion() {
    return Number(localStorage.getItem(`${PREFIX}:schema_version`) || 0);
  }

  async setSchemaVersion(version: number) {
    localStorage.setItem(`${PREFIX}:schema_version`, String(version));
  }

  async getMigration(key: string): Promise<OfflineMigrationRecord | null> {
    return readJson<OfflineMigrationRecord | null>(`${PREFIX}:migration:${key}`, null);
  }

  async markMigrationComplete(key: string) {
    writeJson(`${PREFIX}:migration:${key}`, {
      key,
      completedAt: new Date().toISOString(),
    });
  }

  async saveInspectionDraft(draft: OfflineInspectionDraft) {
    const drafts = readJson<Record<string, OfflineInspectionDraft>>(
      `${PREFIX}:${draft.userId}:drafts`,
      {}
    );
    drafts[draft.inspectionId] = draft;
    writeJson(`${PREFIX}:${draft.userId}:drafts`, drafts);
  }

  async getInspectionDraft(userId: string, inspectionId: string) {
    const drafts = readJson<Record<string, OfflineInspectionDraft>>(
      `${PREFIX}:${userId}:drafts`,
      {}
    );
    return drafts[inspectionId] || null;
  }

  async listInspectionDrafts(userId: string) {
    const drafts = readJson<Record<string, OfflineInspectionDraft>>(
      `${PREFIX}:${userId}:drafts`,
      {}
    );
    return Object.values(drafts).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async deleteInspectionDraft(userId: string, inspectionId: string) {
    const drafts = readJson<Record<string, OfflineInspectionDraft>>(
      `${PREFIX}:${userId}:drafts`,
      {}
    );
    delete drafts[inspectionId];
    writeJson(`${PREFIX}:${userId}:drafts`, drafts);
  }

  async upsertQueueEntry(entry: OfflineQueueEntry) {
    const queue = await this.listQueueEntries(entry.userId);
    const existingIndex = queue.findIndex(
      (item) => item.userId === entry.userId && item.idempotencyKey === entry.idempotencyKey
    );
    if (existingIndex >= 0) {
      const existing = queue[existingIndex];
      queue[existingIndex] = {
        ...entry,
        id: existing.id,
        createdAt: existing.createdAt,
        retryCount: existing.retryCount,
      };
    } else {
      queue.push(entry);
    }
    await this.replaceQueueEntries(entry.userId, queue);
    return existingIndex >= 0 ? queue[existingIndex] : entry;
  }

  async listQueueEntries(userId: string) {
    return readJson<OfflineQueueEntry[]>(`${PREFIX}:${userId}:queue`, []);
  }

  async replaceQueueEntries(userId: string, entries: OfflineQueueEntry[]) {
    writeJson(`${PREFIX}:${userId}:queue`, entries);
  }

  async removeQueueEntry(userId: string, queueId: string) {
    const queue = await this.listQueueEntries(userId);
    await this.replaceQueueEntries(
      userId,
      queue.filter((entry) => entry.id !== queueId)
    );
  }

  async saveEvidence(record: OfflineEvidenceRecord) {
    const evidence = await this.listEvidence(record.userId);
    const next = evidence.filter((item) => item.id !== record.id);
    next.push(record);
    writeJson(`${PREFIX}:${record.userId}:evidence`, next);
  }

  async listEvidence(userId: string, inspectionId?: string) {
    const evidence = readJson<OfflineEvidenceRecord[]>(`${PREFIX}:${userId}:evidence`, []);
    return inspectionId
      ? evidence.filter((item) => item.inspectionId === inspectionId)
      : evidence;
  }

  async saveComplianceTemplate(record: OfflineComplianceTemplateRecord) {
    writeJson(`${PREFIX}:compliance-template:${record.cacheKey}`, record);
  }

  async getComplianceTemplate(cacheKey: string) {
    return readJson<OfflineComplianceTemplateRecord | null>(
      `${PREFIX}:compliance-template:${cacheKey}`,
      null
    );
  }

  async saveComplianceResponse(record: OfflineComplianceResponseRecord) {
    const responses = await this.listComplianceResponses(record.userId, record.inspectionId);
    const next = responses.filter((item) => item.id !== record.id);
    next.push(record);
    writeJson(`${PREFIX}:${record.userId}:${record.inspectionId}:compliance-responses`, next);
  }

  async listComplianceResponses(userId: string, inspectionId: string) {
    return readJson<OfflineComplianceResponseRecord[]>(
      `${PREFIX}:${userId}:${inspectionId}:compliance-responses`,
      []
    );
  }
}
