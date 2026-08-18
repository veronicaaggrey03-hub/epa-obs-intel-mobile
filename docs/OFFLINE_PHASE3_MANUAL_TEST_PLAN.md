# Phase 3 Native Offline Storage Manual Acceptance Plan

Use a real Android/iOS device or emulator with airplane-mode controls. For every test, verify:

- no data loss
- no duplicate inspection
- no duplicate evidence
- no duplicate signature
- no duplicate approval/submission package
- correct final workflow status
- `workflow_data.schema_version` remains `2`
- sector, subtype, inspection type, and form type remain canonical contract values

## Test A — online create, save, submit

1. Sign in online.
2. Create a New Undertaking inspection.
3. Choose sector and subtype.
4. Fill required fields, capture GPS, add signature.
5. Save draft.
6. Submit/complete.
7. Confirm one inspection exists in Supabase and no pending local queue remains.

## Test B — offline create, save, close app, reopen

1. Turn on airplane mode.
2. Create a New Undertaking inspection.
3. Choose sector and subtype.
4. Fill required fields.
5. Save draft.
6. Force-close the app.
7. Reopen while still offline.
8. Open the same draft and confirm all values, IDs, timestamps, sector/subtype, and workflow data are unchanged.

## Test C — offline create with photo/signature, close, reopen

1. Turn on airplane mode.
2. Create an inspection.
3. Add local evidence/signature.
4. Save draft.
5. Force-close and reopen.
6. Confirm signature/evidence references are still visible or queued and local files were not deleted.

## Test D — offline submit, reconnect, automatic sync

1. Turn on airplane mode.
2. Create and save a valid inspection.
3. Tap submit/complete.
4. Confirm the app says it is ready to submit when online.
5. Reconnect.
6. Confirm sync order: inspection draft, evidence/signatures, signature metadata, submission/status transition.
7. Confirm server status only changes after server confirmation.

## Test E — network drops during upload

1. Start online with an inspection containing a signature/evidence upload.
2. Interrupt network during upload.
3. Confirm queue entry remains pending/failed with retryable error.
4. Reconnect and confirm the same deterministic remote path is reused.

## Test F — network drops after inspection sync but before submission transition

1. Queue an offline inspection and submit intent.
2. Reconnect long enough for inspection upsert to complete.
3. Drop network before submit transition.
4. Confirm submission intent remains pending.
5. Reconnect and confirm one final submission transition.

## Test G — tap submit repeatedly while offline

1. Turn on airplane mode.
2. Save a valid draft.
3. Tap submit/complete several times.
4. Confirm only one `SUBMIT_INSPECTION` logical queue item exists for the inspection.

## Test H — reconnect repeatedly / toggle airplane mode

1. Queue multiple offline operations.
2. Toggle airplane mode repeatedly.
3. Confirm the coordinator does not run overlapping sync loops.
4. Confirm no duplicate Supabase rows or storage objects.

## Test I — desktop updates record while mobile has unsynced local changes

1. Save a draft on mobile and disconnect.
2. Change the same inspection on desktop.
3. Edit locally on mobile and reconnect.
4. Confirm conflict is detected when server revision/status indicates a newer correction/returned state.
5. Confirm local draft is preserved for explicit resolution.

## Remaining observation checklist

- Inspect SQLite tables: `offline_inspections`, `offline_sync_queue`, `offline_evidence`, `offline_signatures`.
- Confirm legacy `epa_offline_v1:*` data imports once and does not duplicate on second startup.
- Confirm Supabase auth storage still works through the existing `expo-sqlite/localStorage/install` polyfill.

## User-facing sync states to verify

- Saved offline
- Waiting for connection
- Syncing
- Synced
- Pending sync
- Ready to submit when online
- Sync failed — action required
- Submitted
