# EPA OBS Intel Mobile

Offline-first mobile field application for the EPA Environmental Inspection Platform.

The mobile app is for field operations: creating inspection drafts, collecting GPS, completing New/Existing Undertaking screening field forms, completing compliance monitoring checklists, collecting signatures and question-level evidence, and syncing safely to Supabase for desktop review.

## Requirements

- Node.js compatible with the Expo project
- npm
- Expo CLI through `npx expo`
- Supabase project URL and publishable key
- Native device or emulator for SQLite, camera/photo, signature, and offline acceptance testing

## Environment variables

Create `.env`:

```text
EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable-anon-key>
```

Do not put service-role credentials in the mobile app.

## Install

```bash
npm install
```

## Development

```bash
npx expo start
```

Use a development build or emulator for native SQLite/offline testing. Expo Go may not fully represent the native storage/signature workflow.

## Validation

```bash
npx tsc --noEmit
npm run lint
```

Desktop integration guard tests live in the desktop repo and read this mobile source tree:

```bash
node tests/sharedDataContract.test.mjs
node tests/mobileOfflinePhase3.test.mjs
node tests/sectorFormSchemasPhase4.test.mjs
node tests/finalCompletionMobileCompliance.test.mjs
node tests/finalCompletionWorkflowDashboard.test.mjs
```

## Offline architecture

The app uses a native offline storage adapter with:

- `offline_inspections`
- `offline_sync_queue`
- `offline_evidence`
- `offline_signatures`
- `offline_compliance_templates`
- `offline_compliance_responses`
- `offline_meta`
- `offline_migrations`

The queue is idempotent by user and idempotency key. Repeated saves/submits update queued work instead of creating duplicate inspections, evidence, signatures, collaborators, or compliance responses.

## Sync model

Mobile writes drafts locally and queues:

- inspection upserts
- collaborator upserts
- photo uploads
- question-evidence uploads
- signature uploads
- signature metadata saves
- compliance response saves
- final submit intent

Server confirmation is required before an inspection is treated as formally submitted.

## Compliance monitoring

Mobile does not hardcode compliance checklist questions. It loads the active desktop checklist rows from Supabase `inspection_sections` and `inspection_questions`, caches the template offline, saves responses locally, and syncs to `inspection_responses` using `inspection_id + question_id`.

## Sector field forms

Specialized mobile field forms mirror the official desktop sector field keys for sectors where official desktop forms exist. Generic sectors remain generic until an official specialized source is added.

## Release checklist

Before production release:

1. Run TypeScript and lint.
2. Run the desktop integration/security test suite.
3. Apply Supabase migrations to staging.
4. Verify RLS with separate Officer, Collaborator, Admin, Approval Member, and QA accounts.
5. Perform real-device offline tests from `docs/FINAL_ACCEPTANCE_TEST_PLAN.md` in the desktop repo.
6. Build using the agreed Expo/EAS release profile.

## Manual testing required

Physical device verification remains required for:

- airplane mode create/edit/close/restart
- GPS permissions
- photo evidence
- question-level evidence
- signature capture
- reconnect sync
- notification deep links
- real multi-user RLS behavior
