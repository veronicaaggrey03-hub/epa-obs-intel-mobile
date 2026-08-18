export const OFFLINE_DATABASE_NAME = 'epa_offline_phase3.db';
export const LOCAL_DB_SCHEMA_VERSION = 2;

export const OFFLINE_SCHEMA_SQL = `
PRAGMA journal_mode = WAL;

CREATE TABLE IF NOT EXISTS offline_meta (
  key TEXT PRIMARY KEY NOT NULL,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS offline_migrations (
  key TEXT PRIMARY KEY NOT NULL,
  completed_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS offline_inspections (
  inspection_id TEXT PRIMARY KEY NOT NULL,
  local_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  inspection_code TEXT,
  schema_version INTEGER NOT NULL,
  workflow_data_json TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  status TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  last_synced_at TEXT,
  sync_state TEXT NOT NULL,
  server_revision TEXT
);

CREATE INDEX IF NOT EXISTS idx_offline_inspections_user
  ON offline_inspections(user_id, updated_at);

CREATE TABLE IF NOT EXISTS offline_sync_queue (
  queue_id TEXT PRIMARY KEY NOT NULL,
  operation_type TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  inspection_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  idempotency_key TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  retry_count INTEGER NOT NULL DEFAULT 0,
  last_error TEXT,
  next_retry_at TEXT,
  status TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_offline_sync_queue_idempotency
  ON offline_sync_queue(user_id, idempotency_key);

CREATE INDEX IF NOT EXISTS idx_offline_sync_queue_user_status
  ON offline_sync_queue(user_id, status, created_at);

CREATE TABLE IF NOT EXISTS offline_evidence (
  evidence_id TEXT PRIMARY KEY NOT NULL,
  inspection_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  question_key TEXT,
  local_uri TEXT,
  remote_path TEXT,
  mime_type TEXT NOT NULL,
  metadata_json TEXT NOT NULL,
  upload_status TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_offline_evidence_inspection
  ON offline_evidence(user_id, inspection_id, kind);

CREATE TABLE IF NOT EXISTS offline_signatures (
  signature_id TEXT PRIMARY KEY NOT NULL,
  inspection_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  officer_id TEXT NOT NULL,
  local_uri TEXT,
  remote_path TEXT,
  mime_type TEXT NOT NULL,
  metadata_json TEXT NOT NULL,
  upload_status TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_offline_signatures_identity
  ON offline_signatures(inspection_id, officer_id);

CREATE TABLE IF NOT EXISTS offline_compliance_templates (
  cache_key TEXT PRIMARY KEY NOT NULL,
  sector TEXT NOT NULL,
  inspection_type TEXT NOT NULL,
  template_id TEXT NOT NULL,
  template_version INTEGER NOT NULL,
  sections_json TEXT NOT NULL,
  questions_json TEXT NOT NULL,
  cached_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS offline_compliance_responses (
  response_id TEXT PRIMARY KEY NOT NULL,
  inspection_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  template_id TEXT NOT NULL,
  template_version INTEGER NOT NULL,
  section_id TEXT NOT NULL,
  question_id TEXT NOT NULL,
  question_key TEXT NOT NULL,
  answer TEXT NOT NULL,
  note TEXT NOT NULL,
  evidence_ids_json TEXT NOT NULL,
  captured_at TEXT NOT NULL,
  captured_by TEXT,
  sync_state TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_offline_compliance_response_identity
  ON offline_compliance_responses(inspection_id, question_id);
`;
