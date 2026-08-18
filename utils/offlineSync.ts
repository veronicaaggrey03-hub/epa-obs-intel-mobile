import { decode } from 'base64-arraybuffer';
import { File } from 'expo-file-system';
import { saveMobileInspectionSignature, submitInspectionForReview } from './inspectionRepository';
import { supabase } from './supabase';
import { WORKFLOW_SCHEMA_VERSION } from './inspectionContract';
import {
  getOfflineStorageAdapter,
  legacyOfflineDraftStorageKey,
  legacyOfflineQueueStorageKey,
  normalizeDraftPayload,
} from './offline/offlineDatabase';
import type {
  OfflineQueueEntry,
  OfflineSyncActionType,
  OfflineSyncStatus,
} from './offline/OfflineStorageAdapter';
import {
  classifySyncError,
  nextRetryTimestamp,
} from './offline/syncPolicy';

export type {
  OfflineQueueEntry,
  OfflineSyncActionType,
  OfflineSyncStatus,
} from './offline/OfflineStorageAdapter';

const SERVER_CONTROLLED_FIELDS = new Set([
  'status',
  'approval_status',
  'inspection_code',
  'reviewed_at',
  'reviewed_by',
  'approved_at',
  'approved_by',
  'approved_by_id',
  'approved_by_name',
  'approved_by_role',
  'approval_locked',
  'current_version',
  'created_at',
  'submitted_at',
]);

const ACTION_ORDER: Record<OfflineSyncActionType, number> = {
  UPSERT_INSPECTION: 10,
  UPSERT_COLLABORATOR: 20,
  UPLOAD_PHOTO: 30,
  UPLOAD_SIGNATURE: 40,
  SAVE_SIGNATURE_METADATA: 50,
  SAVE_COMPLIANCE_RESPONSE: 55,
  SUBMIT_INSPECTION: 60,
};

let syncInProgress = false;

export function createStableInspectionId() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const random = Math.floor(Math.random() * 16);
    const value = char === 'x' ? random : (random & 0x3) | 0x8;
    return value.toString(16);
  });
}

export function offlineQueueStorageKey(userId: string) {
  return legacyOfflineQueueStorageKey(userId);
}

export function offlineDraftStorageKey(userId: string, inspectionId: string) {
  return legacyOfflineDraftStorageKey(userId, inspectionId);
}

export function sanitizeInspectionPayloadForMobileUpsert<T extends Record<string, unknown>>(
  payload: T
) {
  return Object.fromEntries(
    Object.entries(payload).filter(([key]) => !SERVER_CONTROLLED_FIELDS.has(key))
  );
}

export function getDeterministicPhotoPath({
  inspectionId,
  assetId,
  extension = 'jpg',
}: {
  inspectionId: string;
  assetId: string;
  extension?: string;
}) {
  return `${inspectionId}/photos/${assetId}.${extension.replace(/^\./, '')}`;
}

export function getDeterministicSignaturePath({
  inspectionId,
  officerId,
  extension = 'png',
}: {
  inspectionId: string;
  officerId: string;
  extension?: string;
}) {
  return `${inspectionId}/signatures/${officerId}.${extension.replace(/^\./, '')}`;
}

export function getDeterministicQuestionEvidencePath({
  inspectionId,
  questionKey,
  assetId,
  extension = 'jpg',
}: {
  inspectionId: string;
  questionKey: string;
  assetId: string;
  extension?: string;
}) {
  const safeQuestionKey = questionKey.replace(/[^a-zA-Z0-9_-]/g, '_');
  return `${inspectionId}/question-evidence/${safeQuestionKey}/${assetId}.${extension.replace(/^\./, '')}`;
}

export async function loadOfflineQueue(userId: string) {
  const adapter = await getOfflineStorageAdapter();
  return adapter.listQueueEntries(userId);
}

export async function saveOfflineQueue(userId: string, entries: OfflineQueueEntry[]) {
  const adapter = await getOfflineStorageAdapter();
  await adapter.replaceQueueEntries(userId, entries);
}

export async function saveOfflineDraft({
  userId,
  inspectionId,
  draft,
}: {
  userId: string;
  inspectionId: string;
  draft: Record<string, unknown>;
}) {
  const adapter = await getOfflineStorageAdapter();
  const now = new Date().toISOString();
  const normalized = normalizeDraftPayload({
    ...draft,
    inspection_id: inspectionId,
    user_id: userId,
    local_updated_at: now,
  });
  await adapter.saveInspectionDraft({
    inspectionId,
    userId,
    payload: normalized,
    schemaVersion: WORKFLOW_SCHEMA_VERSION,
    status: String(normalized.status || 'draft'),
    createdAt: String(normalized.created_at || now),
    updatedAt: now,
    lastSyncedAt: null,
    syncState: 'pending',
    serverRevision: String(normalized.server_updated_at || '') || null,
  });
}

export async function loadOfflineDraft(userId: string, inspectionId: string) {
  const adapter = await getOfflineStorageAdapter();
  return adapter.getInspectionDraft(userId, inspectionId);
}

export async function enqueueOfflineAction<TPayload extends Record<string, unknown>>({
  userId,
  inspectionId,
  action,
  payload,
  idempotencyKey,
}: {
  userId: string;
  inspectionId: string;
  action: OfflineSyncActionType;
  payload: TPayload;
  idempotencyKey?: string;
}) {
  const now = new Date().toISOString();
  const dedupeKey =
    idempotencyKey || `${inspectionId}:${action}:${JSON.stringify(payload).slice(0, 200)}`;

  const entry: OfflineQueueEntry<TPayload> = {
    id: createStableInspectionId(),
    inspectionId,
    userId,
    action,
    payload,
    createdAt: now,
    updatedAt: now,
    retryCount: 0,
    lastError: null,
    nextRetryAt: null,
    status: 'pending',
    idempotencyKey: dedupeKey,
  };

  const adapter = await getOfflineStorageAdapter();
  const savedEntry = await adapter.upsertQueueEntry(entry);

  if (action === 'UPLOAD_PHOTO' || action === 'UPLOAD_SIGNATURE') {
    await adapter.saveEvidence({
      id: dedupeKey,
      inspectionId,
      userId,
      kind: action === 'UPLOAD_PHOTO'
        ? String(payload.questionKey || payload.question_id || '')
          ? 'question_photo'
          : 'photo'
        : 'signature',
      questionKey: String(payload.questionKey || payload.question_id || '') || null,
      localUri: String(payload.localUri || '') || null,
      remotePath: String(payload.path || '') || null,
      mimeType: String(payload.mimeType || 'application/octet-stream'),
      metadata: payload,
      uploadStatus: 'pending',
      createdAt: savedEntry.createdAt,
      updatedAt: savedEntry.updatedAt,
    });
  }

  return savedEntry as OfflineQueueEntry<TPayload>;
}

export async function enqueueInspectionDraft({
  userId,
  inspectionId,
  payload,
}: {
  userId: string;
  inspectionId: string;
  payload: Record<string, unknown>;
}) {
  const sanitized = {
    inspection_id: inspectionId,
    user_id: userId,
    officer_id: userId,
    ...sanitizeInspectionPayloadForMobileUpsert(payload),
  };

  await saveOfflineDraft({ userId, inspectionId, draft: sanitized });

  return enqueueOfflineAction({
    userId,
    inspectionId,
    action: 'UPSERT_INSPECTION',
    payload: sanitized,
    idempotencyKey: `${inspectionId}:UPSERT_INSPECTION`,
  });
}

export async function enqueueOfflineSubmissionIntent({
  userId,
  inspectionId,
}: {
  userId: string;
  inspectionId: string;
}) {
  return enqueueOfflineAction({
    userId,
    inspectionId,
    action: 'SUBMIT_INSPECTION',
    payload: {
      inspection_id: inspectionId,
      offline_safety_classification: 'deferred_status_transition_after_draft_sync',
    },
    idempotencyKey: `${inspectionId}:SUBMIT_INSPECTION`,
  });
}

export function getAggregateOfflineSyncStatus(entries: OfflineQueueEntry[]) {
  if (entries.some((entry) => entry.status === 'conflict')) {
    return 'Conflict requires review';
  }
  if (entries.some((entry) => entry.status === 'syncing')) {
    return 'Syncing';
  }
  if (entries.some((entry) => entry.status === 'failed')) {
    return 'Sync incomplete';
  }
  if (entries.some((entry) => entry.status === 'pending' || entry.status === 'local_only')) {
    return 'Changes pending sync';
  }
  return 'All changes synced';
}

async function uploadLocalFile({
  bucket,
  path,
  uri,
  mimeType,
}: {
  bucket: string;
  path: string;
  uri: string;
  mimeType: string;
}) {
  const file = new File(uri);
  const body = await file.arrayBuffer();

  const { error } = await supabase.storage.from(bucket).upload(path, body, {
    contentType: mimeType,
    upsert: true,
  });

  if (error) throw error;
}

async function uploadSignatureFile({
  path,
  signatureData,
  localUri,
  mimeType,
}: {
  path: string;
  signatureData?: string;
  localUri?: string;
  mimeType: string;
}) {
  let body: ArrayBuffer;

  if (signatureData?.startsWith('data:')) {
    body = decode(signatureData.split(',')[1]);
  } else if (localUri) {
    const file = new File(localUri);
    body = await file.arrayBuffer();
  } else {
    throw new Error('signature_file_missing');
  }

  const { error } = await supabase.storage.from('inspection_photos').upload(path, body, {
    contentType: mimeType || 'image/png',
    upsert: true,
  });

  if (error) throw error;
}

async function processEntry(entry: OfflineQueueEntry) {
  const adapter = await getOfflineStorageAdapter();

  switch (entry.action) {
    case 'UPSERT_INSPECTION': {
      const payload = sanitizeInspectionPayloadForMobileUpsert(entry.payload);
      const serverUpdatedAt = String(entry.payload.server_updated_at || '');

      if (serverUpdatedAt) {
        const { data: serverInspection, error: serverError } = await supabase
          .from('inspections')
          .select('updated_at,status,approval_status,supervisor_remark,reviewed_at')
          .eq('inspection_id', entry.inspectionId)
          .maybeSingle();

        if (serverError) throw serverError;
        if (
          serverInspection?.updated_at &&
          serverInspection.updated_at !== serverUpdatedAt &&
          ['returned', 'correction_required'].includes(
            String(serverInspection.status || serverInspection.approval_status || '').toLowerCase()
          )
        ) {
          throw new Error('server_newer_conflict');
        }
      }

      const { error } = await supabase
        .from('inspections')
        .upsert({ ...payload, inspection_id: entry.inspectionId }, { onConflict: 'inspection_id' });

      if (error) throw error;
      const draft = await adapter.getInspectionDraft(entry.userId, entry.inspectionId);
      if (draft) {
        const syncedAt = new Date().toISOString();
        await adapter.saveInspectionDraft({
          ...draft,
          lastSyncedAt: syncedAt,
          syncState: 'synced',
          serverRevision: syncedAt,
        });
      }
      return;
    }

    case 'UPSERT_COLLABORATOR': {
      const { error } = await supabase
        .from('inspection_collaborators')
        .upsert(entry.payload, { onConflict: 'inspection_id,officer_id' });
      if (error) throw error;
      return;
    }

    case 'UPLOAD_PHOTO': {
      const assetId = String(entry.payload.assetId || entry.id);
      const extension = String(entry.payload.extension || 'jpg');
      const path =
        String(entry.payload.path || '') ||
        (String(entry.payload.questionKey || entry.payload.question_id || '')
          ? getDeterministicQuestionEvidencePath({
              inspectionId: entry.inspectionId,
              questionKey: String(entry.payload.questionKey || entry.payload.question_id),
              assetId,
              extension,
            })
          : getDeterministicPhotoPath({ inspectionId: entry.inspectionId, assetId, extension }));

      await uploadLocalFile({
        bucket: String(entry.payload.bucket || 'inspection_photos'),
        path,
        uri: String(entry.payload.localUri || ''),
        mimeType: String(entry.payload.mimeType || 'image/jpeg'),
      });
      await adapter.saveEvidence({
        id: entry.idempotencyKey,
        inspectionId: entry.inspectionId,
        userId: entry.userId,
        kind: String(entry.payload.questionKey || entry.payload.question_id || '')
          ? 'question_photo'
          : 'photo',
        questionKey: String(entry.payload.questionKey || entry.payload.question_id || '') || null,
        localUri: String(entry.payload.localUri || '') || null,
        remotePath: path,
        mimeType: String(entry.payload.mimeType || 'image/jpeg'),
        metadata: entry.payload,
        uploadStatus: 'synced',
        createdAt: entry.createdAt,
        updatedAt: new Date().toISOString(),
      });
      return;
    }

    case 'UPLOAD_SIGNATURE': {
      const officerId = String(entry.payload.officerId || entry.userId);
      const extension = String(entry.payload.extension || 'png');
      const path =
        String(entry.payload.path || '') ||
        getDeterministicSignaturePath({ inspectionId: entry.inspectionId, officerId, extension });

      await uploadSignatureFile({
        path,
        signatureData: entry.payload.signatureData as string | undefined,
        localUri: entry.payload.localUri as string | undefined,
        mimeType: String(entry.payload.mimeType || 'image/png'),
      });
      await adapter.saveEvidence({
        id: entry.idempotencyKey,
        inspectionId: entry.inspectionId,
        userId: entry.userId,
        kind: 'signature',
        localUri: String(entry.payload.localUri || '') || null,
        remotePath: path,
        mimeType: String(entry.payload.mimeType || 'image/png'),
        metadata: entry.payload,
        uploadStatus: 'synced',
        createdAt: entry.createdAt,
        updatedAt: new Date().toISOString(),
      });
      return;
    }

    case 'SAVE_SIGNATURE_METADATA': {
      await saveMobileInspectionSignature({
        inspectionId: entry.inspectionId,
        signatureData: String(entry.payload.signatureData || ''),
        signatureAsset: (entry.payload.signatureAsset || {}) as Record<string, unknown>,
      });
      return;
    }

    case 'SAVE_COMPLIANCE_RESPONSE': {
      const evidenceIds = Array.isArray(entry.payload.evidence_ids)
        ? entry.payload.evidence_ids
        : [];
      const { error } = await supabase
        .from('inspection_responses')
        .upsert(
          {
            inspection_id: entry.inspectionId,
            question_id: entry.payload.question_id,
            answer: entry.payload.answer,
            notes: entry.payload.note || entry.payload.notes || '',
            photo_urls: evidenceIds,
          },
          {
            onConflict: 'inspection_id,question_id',
          }
        );
      if (error) throw error;
      await adapter.saveComplianceResponse({
        id: entry.idempotencyKey,
        inspectionId: entry.inspectionId,
        userId: entry.userId,
        templateId: String(entry.payload.template_id || ''),
        templateVersion: Number(entry.payload.template_version || 1),
        sectionId: String(entry.payload.section_id || ''),
        questionId: String(entry.payload.question_id || ''),
        questionKey: String(entry.payload.question_key || entry.payload.question_id || ''),
        answer: String(entry.payload.answer || ''),
        note: String(entry.payload.note || entry.payload.notes || ''),
        evidenceIds: evidenceIds.map(String),
        capturedAt: String(entry.payload.captured_at || new Date().toISOString()),
        capturedBy: String(entry.payload.captured_by || entry.userId) || null,
        syncState: 'synced',
      });
      return;
    }

    case 'SUBMIT_INSPECTION': {
      const { data: existing, error: existingError } = await supabase
        .from('inspections')
        .select('status,approval_status,inspection_code')
        .eq('inspection_id', entry.inspectionId)
        .maybeSingle();

      if (existingError) throw existingError;

      const existingStatus = String(existing?.status || existing?.approval_status || '').toLowerCase();
      if (['submitted', 'pending_review', 'approved'].includes(existingStatus)) {
        return;
      }

      await submitInspectionForReview(entry.inspectionId);
      return;
    }
  }
}

export async function syncOfflineQueue(userId: string) {
  if (syncInProgress) {
    return { started: false, message: 'Sync already running' };
  }

  syncInProgress = true;
  const queue = await loadOfflineQueue(userId);
  const remaining = [...queue];

  try {
    const ordered = queue
      .filter((entry) => {
        if (entry.userId !== userId || entry.status === 'synced') return false;
        if (!entry.nextRetryAt) return true;
        return new Date(entry.nextRetryAt).getTime() <= Date.now();
      })
      .sort((a, b) => {
        if (a.inspectionId === b.inspectionId) {
          return ACTION_ORDER[a.action] - ACTION_ORDER[b.action];
        }
        return a.createdAt.localeCompare(b.createdAt);
      });

    for (const entry of ordered) {
      const index = remaining.findIndex((item) => item.id === entry.id);
      if (index < 0) continue;

      remaining[index] = {
        ...remaining[index],
        status: 'syncing',
        updatedAt: new Date().toISOString(),
      };
      await saveOfflineQueue(userId, remaining);

      try {
        console.log('[OFFLINE SYNC]', entry.inspectionId, entry.action, entry.retryCount + 1);
        await processEntry(entry);
        remaining.splice(index, 1);
        await saveOfflineQueue(userId, remaining);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Sync failed';
        const classification = classifySyncError(error);
        const failedStatus: OfflineSyncStatus =
          message === 'server_newer_conflict'
            ? 'conflict'
            : classification.category === 'NON_RETRYABLE'
              ? 'failed'
              : 'pending';

        if (classification.category === 'AUTH_RECOVERY') {
          await supabase.auth.refreshSession();
        }

        remaining[index] = {
          ...remaining[index],
          status: failedStatus,
          retryCount: remaining[index].retryCount + 1,
          lastError:
            failedStatus === 'conflict'
              ? 'This inspection changed while you were offline. Review the latest version before syncing these changes.'
              : classification.userMessage,
          nextRetryAt:
            failedStatus === 'pending'
              ? nextRetryTimestamp(classification.retryAfterMs)
              : null,
          updatedAt: new Date().toISOString(),
        };
        await saveOfflineQueue(userId, remaining);
      }
    }

    return {
      started: true,
      message: getAggregateOfflineSyncStatus(await loadOfflineQueue(userId)),
    };
  } finally {
    syncInProgress = false;
  }
}

export async function hasUnsyncedOfflineWork(userId: string) {
  const queue = await loadOfflineQueue(userId);
  return queue.some((entry) => entry.status !== 'synced');
}
