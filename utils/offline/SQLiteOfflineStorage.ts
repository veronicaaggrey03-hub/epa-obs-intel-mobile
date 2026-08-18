import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
import type {
  OfflineEvidenceRecord,
  OfflineComplianceResponseRecord,
  OfflineComplianceTemplateRecord,
  OfflineInspectionDraft,
  OfflineMigrationRecord,
  OfflineQueueEntry,
  OfflineStorageAdapter,
  OfflineSyncActionType,
  OfflineSyncStatus,
} from './OfflineStorageAdapter';
import {
  LOCAL_DB_SCHEMA_VERSION,
  OFFLINE_DATABASE_NAME,
  OFFLINE_SCHEMA_SQL,
} from './offlineMigrations';

type InspectionRow = {
  inspection_id: string;
  user_id: string;
  schema_version: number;
  payload_json: string;
  status: string;
  created_at: string;
  updated_at: string;
  last_synced_at: string | null;
  sync_state: OfflineSyncStatus;
  server_revision: string | null;
};

type QueueRow = {
  queue_id: string;
  operation_type: OfflineSyncActionType;
  inspection_id: string;
  user_id: string;
  idempotency_key: string;
  payload_json: string;
  retry_count: number;
  last_error: string | null;
  next_retry_at: string | null;
  status: OfflineSyncStatus;
  created_at: string;
  updated_at: string;
};

type EvidenceRow = {
  evidence_id: string;
  inspection_id: string;
  user_id: string;
  kind: 'photo' | 'signature' | 'question_photo';
  question_key: string | null;
  local_uri: string | null;
  remote_path: string | null;
  mime_type: string;
  metadata_json: string;
  upload_status: OfflineSyncStatus;
  created_at: string;
  updated_at: string;
};

type ComplianceTemplateRow = {
  cache_key: string;
  sector: string;
  inspection_type: string;
  template_id: string;
  template_version: number;
  sections_json: string;
  questions_json: string;
  cached_at: string;
};

type ComplianceResponseRow = {
  response_id: string;
  inspection_id: string;
  user_id: string;
  template_id: string;
  template_version: number;
  section_id: string;
  question_id: string;
  question_key: string;
  answer: string;
  note: string;
  evidence_ids_json: string;
  captured_at: string;
  captured_by: string | null;
  sync_state: OfflineSyncStatus;
};

const safeParse = <T,>(value: string | null | undefined, fallback: T): T => {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
};

export class SQLiteOfflineStorage implements OfflineStorageAdapter {
  private db: SQLiteDatabase | null = null;

  async initialize() {
    const db = await this.getDb();
    await db.execAsync(OFFLINE_SCHEMA_SQL);
    await this.applyAdditiveMigrations();
    await this.setSchemaVersion(LOCAL_DB_SCHEMA_VERSION);
  }

  private async applyAdditiveMigrations() {
    const db = await this.getDb();
    try {
      await db.execAsync('ALTER TABLE offline_evidence ADD COLUMN question_key TEXT');
    } catch {
      // Column already exists on upgraded/fresh databases.
    }
  }

  private async getDb() {
    if (!this.db) {
      this.db = await openDatabaseAsync(OFFLINE_DATABASE_NAME);
    }
    return this.db;
  }

  async getSchemaVersion() {
    const db = await this.getDb();
    const rows = await db.getAllAsync<{ value: string }>(
      'SELECT value FROM offline_meta WHERE key = ? LIMIT 1',
      ['schema_version']
    );
    return Number(rows[0]?.value || 0);
  }

  async setSchemaVersion(version: number) {
    const db = await this.getDb();
    await db.runAsync(
      `INSERT INTO offline_meta(key, value, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
      ['schema_version', String(version), new Date().toISOString()]
    );
  }

  async getMigration(key: string): Promise<OfflineMigrationRecord | null> {
    const db = await this.getDb();
    const rows = await db.getAllAsync<{ key: string; completed_at: string }>(
      'SELECT key, completed_at FROM offline_migrations WHERE key = ? LIMIT 1',
      [key]
    );
    const row = rows[0];
    return row ? { key: row.key, completedAt: row.completed_at } : null;
  }

  async markMigrationComplete(key: string) {
    const db = await this.getDb();
    await db.runAsync(
      `INSERT INTO offline_migrations(key, completed_at)
       VALUES (?, ?)
       ON CONFLICT(key) DO UPDATE SET completed_at = excluded.completed_at`,
      [key, new Date().toISOString()]
    );
  }

  async saveInspectionDraft(draft: OfflineInspectionDraft) {
    const db = await this.getDb();
    const workflowData =
      draft.payload.workflow_data && typeof draft.payload.workflow_data === 'object'
        ? draft.payload.workflow_data
        : {};
    await db.runAsync(
      `INSERT INTO offline_inspections(
        inspection_id, local_id, user_id, inspection_code, schema_version,
        workflow_data_json, payload_json, status, created_at, updated_at,
        last_synced_at, sync_state, server_revision
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(inspection_id) DO UPDATE SET
        user_id = excluded.user_id,
        inspection_code = excluded.inspection_code,
        schema_version = excluded.schema_version,
        workflow_data_json = excluded.workflow_data_json,
        payload_json = excluded.payload_json,
        status = excluded.status,
        updated_at = excluded.updated_at,
        last_synced_at = excluded.last_synced_at,
        sync_state = excluded.sync_state,
        server_revision = excluded.server_revision`,
      [
        draft.inspectionId,
        draft.inspectionId,
        draft.userId,
        String(draft.payload.inspection_code || ''),
        draft.schemaVersion,
        JSON.stringify(workflowData),
        JSON.stringify(draft.payload),
        draft.status,
        draft.createdAt,
        draft.updatedAt,
        draft.lastSyncedAt,
        draft.syncState,
        draft.serverRevision,
      ]
    );
  }

  async getInspectionDraft(userId: string, inspectionId: string) {
    const db = await this.getDb();
    const rows = await db.getAllAsync<InspectionRow>(
      'SELECT * FROM offline_inspections WHERE user_id = ? AND inspection_id = ? LIMIT 1',
      [userId, inspectionId]
    );
    return rows[0] ? this.mapInspection(rows[0]) : null;
  }

  async listInspectionDrafts(userId: string) {
    const db = await this.getDb();
    const rows = await db.getAllAsync<InspectionRow>(
      'SELECT * FROM offline_inspections WHERE user_id = ? ORDER BY updated_at DESC',
      [userId]
    );
    return rows.map((row) => this.mapInspection(row));
  }

  async deleteInspectionDraft(userId: string, inspectionId: string) {
    const db = await this.getDb();
    await db.runAsync(
      'DELETE FROM offline_inspections WHERE user_id = ? AND inspection_id = ?',
      [userId, inspectionId]
    );
  }

  async upsertQueueEntry(entry: OfflineQueueEntry) {
    const db = await this.getDb();
    await db.runAsync(
      `INSERT INTO offline_sync_queue(
        queue_id, operation_type, entity_type, entity_id, inspection_id, user_id,
        idempotency_key, payload_json, retry_count, last_error, next_retry_at,
        status, created_at, updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(user_id, idempotency_key) DO UPDATE SET
        queue_id = offline_sync_queue.queue_id,
        operation_type = excluded.operation_type,
        entity_type = excluded.entity_type,
        entity_id = excluded.entity_id,
        inspection_id = excluded.inspection_id,
        payload_json = excluded.payload_json,
        retry_count = offline_sync_queue.retry_count,
        last_error = excluded.last_error,
        next_retry_at = excluded.next_retry_at,
        status = excluded.status,
        updated_at = excluded.updated_at`,
      [
        entry.id,
        entry.action,
        this.entityTypeForAction(entry.action),
        entry.inspectionId,
        entry.inspectionId,
        entry.userId,
        entry.idempotencyKey,
        JSON.stringify(entry.payload),
        entry.retryCount,
        entry.lastError,
        entry.nextRetryAt || null,
        entry.status,
        entry.createdAt,
        entry.updatedAt,
      ]
    );

    const rows = await db.getAllAsync<QueueRow>(
      'SELECT * FROM offline_sync_queue WHERE user_id = ? AND idempotency_key = ? LIMIT 1',
      [entry.userId, entry.idempotencyKey]
    );
    return rows[0] ? this.mapQueue(rows[0]) : entry;
  }

  async listQueueEntries(userId: string) {
    const db = await this.getDb();
    const rows = await db.getAllAsync<QueueRow>(
      'SELECT * FROM offline_sync_queue WHERE user_id = ? ORDER BY created_at ASC',
      [userId]
    );
    return rows.map((row) => this.mapQueue(row));
  }

  async replaceQueueEntries(userId: string, entries: OfflineQueueEntry[]) {
    const db = await this.getDb();
    await db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM offline_sync_queue WHERE user_id = ?', [userId]);
      for (const entry of entries) {
        await this.upsertQueueEntry(entry);
      }
    });
  }

  async removeQueueEntry(userId: string, queueId: string) {
    const db = await this.getDb();
    await db.runAsync(
      'DELETE FROM offline_sync_queue WHERE user_id = ? AND queue_id = ?',
      [userId, queueId]
    );
  }

  async saveEvidence(record: OfflineEvidenceRecord) {
    const db = await this.getDb();
    await db.runAsync(
      `INSERT INTO offline_evidence(
        evidence_id, inspection_id, user_id, kind, local_uri, remote_path,
        question_key, mime_type, metadata_json, upload_status, created_at, updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(evidence_id) DO UPDATE SET
        local_uri = excluded.local_uri,
        remote_path = excluded.remote_path,
        question_key = excluded.question_key,
        mime_type = excluded.mime_type,
        metadata_json = excluded.metadata_json,
        upload_status = excluded.upload_status,
        updated_at = excluded.updated_at`,
      [
        record.id,
        record.inspectionId,
        record.userId,
        record.kind,
        record.localUri,
        record.remotePath,
        record.questionKey || null,
        record.mimeType,
        JSON.stringify(record.metadata),
        record.uploadStatus,
        record.createdAt,
        record.updatedAt,
      ]
    );
  }

  async listEvidence(userId: string, inspectionId?: string) {
    const db = await this.getDb();
    const rows = inspectionId
      ? await db.getAllAsync<EvidenceRow>(
          'SELECT * FROM offline_evidence WHERE user_id = ? AND inspection_id = ? ORDER BY created_at ASC',
          [userId, inspectionId]
        )
      : await db.getAllAsync<EvidenceRow>(
          'SELECT * FROM offline_evidence WHERE user_id = ? ORDER BY created_at ASC',
          [userId]
        );
    return rows.map((row) => this.mapEvidence(row));
  }

  async saveComplianceTemplate(record: OfflineComplianceTemplateRecord) {
    const db = await this.getDb();
    await db.runAsync(
      `INSERT INTO offline_compliance_templates(
        cache_key, sector, inspection_type, template_id, template_version,
        sections_json, questions_json, cached_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(cache_key) DO UPDATE SET
        sector = excluded.sector,
        inspection_type = excluded.inspection_type,
        template_id = excluded.template_id,
        template_version = excluded.template_version,
        sections_json = excluded.sections_json,
        questions_json = excluded.questions_json,
        cached_at = excluded.cached_at`,
      [
        record.cacheKey,
        record.sector,
        record.inspectionType,
        record.templateId,
        record.templateVersion,
        JSON.stringify(record.sections),
        JSON.stringify(record.questions),
        record.cachedAt,
      ]
    );
  }

  async getComplianceTemplate(cacheKey: string) {
    const db = await this.getDb();
    const rows = await db.getAllAsync<ComplianceTemplateRow>(
      'SELECT * FROM offline_compliance_templates WHERE cache_key = ? LIMIT 1',
      [cacheKey]
    );
    const row = rows[0];
    return row
      ? {
          cacheKey: row.cache_key,
          sector: row.sector,
          inspectionType: row.inspection_type,
          templateId: row.template_id,
          templateVersion: row.template_version,
          sections: safeParse<Record<string, unknown>[]>(row.sections_json, []),
          questions: safeParse<Record<string, unknown>[]>(row.questions_json, []),
          cachedAt: row.cached_at,
        }
      : null;
  }

  async saveComplianceResponse(record: OfflineComplianceResponseRecord) {
    const db = await this.getDb();
    await db.runAsync(
      `INSERT INTO offline_compliance_responses(
        response_id, inspection_id, user_id, template_id, template_version,
        section_id, question_id, question_key, answer, note, evidence_ids_json,
        captured_at, captured_by, sync_state
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(response_id) DO UPDATE SET
        template_id = excluded.template_id,
        template_version = excluded.template_version,
        section_id = excluded.section_id,
        question_id = excluded.question_id,
        question_key = excluded.question_key,
        answer = excluded.answer,
        note = excluded.note,
        evidence_ids_json = excluded.evidence_ids_json,
        captured_at = excluded.captured_at,
        captured_by = excluded.captured_by,
        sync_state = excluded.sync_state`,
      [
        record.id,
        record.inspectionId,
        record.userId,
        record.templateId,
        record.templateVersion,
        record.sectionId,
        record.questionId,
        record.questionKey,
        record.answer,
        record.note,
        JSON.stringify(record.evidenceIds),
        record.capturedAt,
        record.capturedBy,
        record.syncState,
      ]
    );
  }

  async listComplianceResponses(userId: string, inspectionId: string) {
    const db = await this.getDb();
    const rows = await db.getAllAsync<ComplianceResponseRow>(
      'SELECT * FROM offline_compliance_responses WHERE user_id = ? AND inspection_id = ? ORDER BY captured_at ASC',
      [userId, inspectionId]
    );
    return rows.map((row) => ({
      id: row.response_id,
      inspectionId: row.inspection_id,
      userId: row.user_id,
      templateId: row.template_id,
      templateVersion: row.template_version,
      sectionId: row.section_id,
      questionId: row.question_id,
      questionKey: row.question_key,
      answer: row.answer,
      note: row.note,
      evidenceIds: safeParse<string[]>(row.evidence_ids_json, []),
      capturedAt: row.captured_at,
      capturedBy: row.captured_by,
      syncState: row.sync_state,
    }));
  }

  private mapInspection(row: InspectionRow): OfflineInspectionDraft {
    return {
      inspectionId: row.inspection_id,
      userId: row.user_id,
      payload: safeParse(row.payload_json, {}),
      schemaVersion: row.schema_version,
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      lastSyncedAt: row.last_synced_at,
      syncState: row.sync_state,
      serverRevision: row.server_revision,
    };
  }

  private mapQueue(row: QueueRow): OfflineQueueEntry {
    return {
      id: row.queue_id,
      inspectionId: row.inspection_id,
      userId: row.user_id,
      action: row.operation_type,
      payload: safeParse(row.payload_json, {}),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      retryCount: row.retry_count,
      lastError: row.last_error,
      nextRetryAt: row.next_retry_at,
      status: row.status,
      idempotencyKey: row.idempotency_key,
    };
  }

  private mapEvidence(row: EvidenceRow): OfflineEvidenceRecord {
    return {
      id: row.evidence_id,
      inspectionId: row.inspection_id,
      userId: row.user_id,
      kind: row.kind,
      questionKey: row.question_key,
      localUri: row.local_uri,
      remotePath: row.remote_path,
      mimeType: row.mime_type,
      metadata: safeParse(row.metadata_json, {}),
      uploadStatus: row.upload_status,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  private entityTypeForAction(action: OfflineSyncActionType) {
    if (action === 'UPLOAD_PHOTO') return 'evidence';
    if (action === 'UPLOAD_SIGNATURE' || action === 'SAVE_SIGNATURE_METADATA') {
      return 'signature';
    }
    if (action === 'UPSERT_COLLABORATOR') return 'collaborator';
    if (action === 'SUBMIT_INSPECTION') return 'submission';
    return 'inspection';
  }
}
