export type SyncErrorCategory =
  | 'RETRYABLE'
  | 'NON_RETRYABLE'
  | 'AUTH_RECOVERY';

export type SyncErrorClassification = {
  category: SyncErrorCategory;
  userMessage: string;
  retryAfterMs: number | null;
};

const valueFromError = (error: unknown, key: string) => {
  if (!error || typeof error !== 'object') return '';
  const record = error as Record<string, unknown>;
  return String(record[key] || '');
};

export function classifySyncError(error: unknown): SyncErrorClassification {
  const message =
    error instanceof Error
      ? error.message
      : String(error || 'Sync failed');
  const lower = message.toLowerCase();
  const status = Number(
    valueFromError(error, 'status') ||
      valueFromError(error, 'statusCode') ||
      valueFromError(error, 'code')
  );
  const code = valueFromError(error, 'code').toLowerCase();

  if (
    status === 401 ||
    lower.includes('jwt') ||
    lower.includes('token') ||
    lower.includes('auth session') ||
    lower.includes('not signed in')
  ) {
    return {
      category: 'AUTH_RECOVERY',
      userMessage: 'Session refresh required before this can sync.',
      retryAfterMs: 30_000,
    };
  }

  if (
    lower.includes('network') ||
    lower.includes('offline') ||
    lower.includes('timeout') ||
    lower.includes('failed to fetch') ||
    lower.includes('fetch failed') ||
    lower.includes('connection') ||
    lower.includes('temporarily unavailable') ||
    status === 408 ||
    status === 409 ||
    status === 425 ||
    status === 429 ||
    status >= 500
  ) {
    return {
      category: 'RETRYABLE',
      userMessage: message,
      retryAfterMs: status === 429 ? 120_000 : 30_000,
    };
  }

  if (
    lower.includes('permission denied') ||
    lower.includes('rls') ||
    lower.includes('not authorised') ||
    lower.includes('not authorized') ||
    lower.includes('signature_not_authorized') ||
    lower.includes('required signatures are incomplete') ||
    lower.includes('required_signatures_incomplete') ||
    lower.includes('unsupported schema') ||
    lower.includes('malformed') ||
    lower.includes('validation') ||
    code === '23502' ||
    code === '23503' ||
    code === '23514' ||
    (status >= 400 && status < 500)
  ) {
    return {
      category: 'NON_RETRYABLE',
      userMessage: message,
      retryAfterMs: null,
    };
  }

  return {
    category: 'RETRYABLE',
    userMessage: message,
    retryAfterMs: 30_000,
  };
}

export function nextRetryTimestamp(retryAfterMs: number | null) {
  return retryAfterMs
    ? new Date(Date.now() + retryAfterMs).toISOString()
    : null;
}
