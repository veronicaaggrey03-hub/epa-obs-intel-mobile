export type OfflineSyncStatus =
  | 'local_only'
  | 'pending'
  | 'syncing'
  | 'synced'
  | 'failed'
  | 'conflict';

export type OfflineSyncActionType =
  | 'UPSERT_INSPECTION'
  | 'UPSERT_COLLABORATOR'
  | 'UPLOAD_PHOTO'
  | 'UPLOAD_SIGNATURE'
  | 'SAVE_SIGNATURE_METADATA'
  | 'SAVE_COMPLIANCE_RESPONSE'
  | 'SUBMIT_INSPECTION';

export type OfflineQueueEntry<TPayload = Record<string, unknown>> = {
  id: string;
  inspectionId: string;
  userId: string;
  action: OfflineSyncActionType;
  payload: TPayload;
  createdAt: string;
  updatedAt: string;
  retryCount: number;
  lastError: string | null;
  nextRetryAt?: string | null;
  status: OfflineSyncStatus;
  idempotencyKey: string;
};

export type OfflineInspectionDraft = {
  inspectionId: string;
  userId: string;
  payload: Record<string, unknown>;
  schemaVersion: number;
  status: string;
  createdAt: string;
  updatedAt: string;
  lastSyncedAt: string | null;
  syncState: OfflineSyncStatus;
  serverRevision: string | null;
};

export type OfflineEvidenceRecord = {
  id: string;
  inspectionId: string;
  userId: string;
  kind: 'photo' | 'signature' | 'question_photo';
  questionKey?: string | null;
  localUri: string | null;
  remotePath: string | null;
  mimeType: string;
  metadata: Record<string, unknown>;
  uploadStatus: OfflineSyncStatus;
  createdAt: string;
  updatedAt: string;
};

export type OfflineComplianceTemplateRecord = {
  cacheKey: string;
  sector: string;
  inspectionType: string;
  templateId: string;
  templateVersion: number;
  sections: Record<string, unknown>[];
  questions: Record<string, unknown>[];
  cachedAt: string;
};

export type OfflineComplianceResponseRecord = {
  id: string;
  inspectionId: string;
  userId: string;
  templateId: string;
  templateVersion: number;
  sectionId: string;
  questionId: string;
  questionKey: string;
  answer: string;
  note: string;
  evidenceIds: string[];
  capturedAt: string;
  capturedBy: string | null;
  syncState: OfflineSyncStatus;
};

export type OfflineMigrationRecord = {
  key: string;
  completedAt: string;
};

export interface OfflineStorageAdapter {
  initialize(): Promise<void>;
  getSchemaVersion(): Promise<number>;
  setSchemaVersion(version: number): Promise<void>;
  getMigration(key: string): Promise<OfflineMigrationRecord | null>;
  markMigrationComplete(key: string): Promise<void>;
  saveInspectionDraft(draft: OfflineInspectionDraft): Promise<void>;
  getInspectionDraft(userId: string, inspectionId: string): Promise<OfflineInspectionDraft | null>;
  listInspectionDrafts(userId: string): Promise<OfflineInspectionDraft[]>;
  deleteInspectionDraft(userId: string, inspectionId: string): Promise<void>;
  upsertQueueEntry(entry: OfflineQueueEntry): Promise<OfflineQueueEntry>;
  listQueueEntries(userId: string): Promise<OfflineQueueEntry[]>;
  replaceQueueEntries(userId: string, entries: OfflineQueueEntry[]): Promise<void>;
  removeQueueEntry(userId: string, queueId: string): Promise<void>;
  saveEvidence(record: OfflineEvidenceRecord): Promise<void>;
  listEvidence(userId: string, inspectionId?: string): Promise<OfflineEvidenceRecord[]>;
  saveComplianceTemplate(record: OfflineComplianceTemplateRecord): Promise<void>;
  getComplianceTemplate(cacheKey: string): Promise<OfflineComplianceTemplateRecord | null>;
  saveComplianceResponse(record: OfflineComplianceResponseRecord): Promise<void>;
  listComplianceResponses(userId: string, inspectionId: string): Promise<OfflineComplianceResponseRecord[]>;
}
