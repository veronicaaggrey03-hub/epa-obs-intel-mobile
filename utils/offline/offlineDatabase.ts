import { Platform } from 'react-native';
import {
  WORKFLOW_SCHEMA_VERSION,
  formTypeForInspectionType,
  normalizeInspectionType,
  normalizeSectorKey,
  normalizeSubtypeKey,
} from '../inspectionContract';
import type {
  OfflineInspectionDraft,
  OfflineQueueEntry,
  OfflineStorageAdapter,
} from './OfflineStorageAdapter';
import { BrowserOfflineStorage } from './BrowserOfflineStorage';
import { SQLiteOfflineStorage } from './SQLiteOfflineStorage';

const LEGACY_PREFIX = 'epa_offline_v1';
const LEGACY_MIGRATION_KEY = 'legacy_localstorage_epa_offline_v1';

let adapterPromise: Promise<OfflineStorageAdapter> | null = null;

export function createOfflineStorageAdapter(): OfflineStorageAdapter {
  return Platform.OS === 'web'
    ? new BrowserOfflineStorage()
    : new SQLiteOfflineStorage();
}

export async function getOfflineStorageAdapter() {
  if (!adapterPromise) {
    adapterPromise = (async () => {
      const adapter = createOfflineStorageAdapter();
      await adapter.initialize();
      await migrateLegacyLocalStorage(adapter);
      return adapter;
    })();
  }
  return adapterPromise;
}

export function legacyOfflineQueueStorageKey(userId: string) {
  return `${LEGACY_PREFIX}:${userId}:queue`;
}

export function legacyOfflineDraftStorageKey(userId: string, inspectionId: string) {
  return `${LEGACY_PREFIX}:${userId}:draft:${inspectionId}`;
}

const readLegacyJson = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

const hasLocalStorage = () =>
  typeof localStorage !== 'undefined' &&
  typeof localStorage.getItem === 'function' &&
  typeof localStorage.key === 'function';

export function normalizeDraftPayload(
  payload: Record<string, unknown>
): Record<string, unknown> {
  const workflowData =
    payload.workflow_data && typeof payload.workflow_data === 'object'
      ? (payload.workflow_data as Record<string, unknown>)
      : {};
  const canonicalSector = normalizeSectorKey(
    workflowData.sector || payload.sector || workflowData.undertakingType
  );
  const canonicalInspectionType = normalizeInspectionType(
    workflowData.inspection_type ||
      workflowData.screening_type ||
      workflowData.form_type ||
      payload.inspection_type
  );
  const canonicalSubtype = normalizeSubtypeKey(
    canonicalSector,
    workflowData.undertaking_subtype || workflowData.undertakingSubtype || ''
  );
  const canonicalFormType =
    formTypeForInspectionType(canonicalInspectionType) ||
    String(workflowData.form_type || '');

  return {
    ...payload,
    sector: canonicalSector || payload.sector || null,
    workflow_data: {
      ...workflowData,
      schema_version: WORKFLOW_SCHEMA_VERSION,
      sector: canonicalSector,
      undertaking_subtype: canonicalSubtype,
      inspection_type: canonicalInspectionType,
      screening_type: canonicalInspectionType,
      form_type: canonicalFormType,
    },
  };
}

function queueFromLegacy(value: unknown): OfflineQueueEntry[] {
  return Array.isArray(value) ? (value as OfflineQueueEntry[]) : [];
}

function findLegacyUserIds() {
  if (!hasLocalStorage()) return [];
  const ids = new Set<string>();

  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index) || '';
    const match = key.match(/^epa_offline_v1:([^:]+):(queue|draft:)/);
    if (match?.[1]) {
      ids.add(match[1]);
    }
  }

  return [...ids];
}

async function migrateLegacyLocalStorage(adapter: OfflineStorageAdapter) {
  if (!hasLocalStorage()) return;
  if (await adapter.getMigration(LEGACY_MIGRATION_KEY)) return;

  const userIds = findLegacyUserIds();
  for (const userId of userIds) {
    const queue = queueFromLegacy(
      readLegacyJson<unknown>(legacyOfflineQueueStorageKey(userId), [])
    );

    for (const entry of queue) {
      await adapter.upsertQueueEntry({
        ...entry,
        userId: entry.userId || userId,
        status: entry.status === 'syncing' ? 'pending' : entry.status,
        nextRetryAt: entry.nextRetryAt || null,
      });
    }

    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index) || '';
      const prefix = `${LEGACY_PREFIX}:${userId}:draft:`;
      if (!key.startsWith(prefix)) continue;

      const inspectionId = key.slice(prefix.length);
      const legacyDraft = readLegacyJson<Record<string, unknown>>(key, {});
      if (!inspectionId || Object.keys(legacyDraft).length === 0) continue;

      const normalized = normalizeDraftPayload(legacyDraft);
      const now = new Date().toISOString();
      await adapter.saveInspectionDraft({
        inspectionId,
        userId,
        payload: normalized,
        schemaVersion: WORKFLOW_SCHEMA_VERSION,
        status: String(normalized.status || 'draft'),
        createdAt: String(normalized.created_at || now),
        updatedAt: String(normalized.updated_at || normalized.local_updated_at || now),
        lastSyncedAt: null,
        syncState: queue.some((entry) => entry.inspectionId === inspectionId)
          ? 'pending'
          : 'local_only',
        serverRevision: String(normalized.server_updated_at || '') || null,
      } satisfies OfflineInspectionDraft);
    }
  }

  await adapter.markMigrationComplete(LEGACY_MIGRATION_KEY);
}
