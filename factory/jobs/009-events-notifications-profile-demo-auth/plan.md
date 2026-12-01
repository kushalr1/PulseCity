Stack: react-native
Skills: none
Size: L
Risk: auth
Reviews: security, ux, ui, code, tests
Design: needed
Platform: macOS / iPhone 16e simulator available; native notification permission and delivery require manual iOS verification

Risk reason: demo-session persistence remains in scope; no real credentials, backend, database, or remote authentication are approved.

## Existing implementation

- Reminder scheduling, cancellation, and OS listing helpers are in `src/features/events/application/event-reminders.ts:39-87`.
- `src/features/events/presentation/events-screen.tsx:33-119` currently owns recovery state and runs reconciliation from screen lifecycle/state changes; save/reminder actions continue below lines 131-260.
- Saved event state and latest-state mutation support are in `src/providers/app-bootstrap-provider.tsx:69-111`; bootstrap has late-hydration merge behavior in `src/providers/app-bootstrap.ts:76-121`.
- Round-7 build report says recovery cases remain order-dependent: 3 of 4 focused cases failed and the full behavior test file failed; details in `build.md`.

## Files to change

- `src/features/events/application/event-reminders.ts` — own the single serialized queue, per-event locks, OS reconciliation, recovery result, and queued expiry cleanup.
- `src/features/events/presentation/events-screen.tsx` — call queued actions and render the newest recovery result; remove screen-owned recovery/reconciliation loops.
- `src/providers/app-bootstrap-provider.tsx` — start recovery once after saved-state hydration and again on `AppState` foreground; expose latest recovery state and latest-state access/update to queued work.
- `src/providers/app-bootstrap.ts` — preserve current startup defaults and late hydration merge; ensure recovery does not persist empty fallback state while hydration is unresolved.
- `tests/features/events-notifications-profile.behavior.test.tsx`, `tests/features/events-reminders.behavior.test.tsx`, `tests/app-bootstrap.behavior.test.tsx` — deterministic queue, lifecycle, reconciliation, and hydration-race regressions.

## Approach per acceptance criteria

- Keep Task 9’s approved local/demo scope: Events, local notification inbox/preferences, Profile, demo session, saved events, and local reminders. No backend, JWT, credential storage, or server push.
- One queue in `event-reminders.ts` serializes scheduling, cancellation, recovery, and expired-event cleanup. Acquire an event lock synchronously before any asynchronous work; release in `finally`. Each queued action obtains the latest app state only when it begins and applies a narrow updater to that latest state, never writes an earlier snapshot.
- Recovery runs once when bootstrap finishes loading and on transition back to foreground. It does not run on arbitrary state changes or each Events render. A monotonically identified pass publishes the result only if it is still newest; every pass reaches a finished state in `finally`, including stale, failed, and thrown passes.
- Treat OS scheduled requests as truth. Match `eventId` in notification data. For every native request: cancel all if event is unsaved or expired; keep one if saved and upcoming; cancel duplicates beyond that one. Saved reminder records are cache only and cannot claim an active reminder absent from the OS list. Preserve explicit retry/error UI when native cancellation fails.
- Expired-event cleanup is an action in the same queue: read latest saves, cancel native requests for past events, move saved events into Past, and cancel their reminder metadata without discarding saved history.
- Tests reset fake native schedules, storage, and queue in `beforeEach`; expose/await a queue drain instead of fixed sleeps. Add four focused cases: duplicate/unsaved native reconciliation; latest-state save mutation while recovery is pending; stale/error/throw recovery always finishes and newest result wins; expiry cleanup serialized with schedule/cancel. Run those four, then the complete notification behavior file in arbitrary order, then `npx expo export`.
- Keep existing Task 9 acceptance: permission only after a reminder action; browsing and saves remain usable after denial; local reminders only; no false event-change/cancellation notifications; Home bell and inbox remain distinct Updates / opt-in For you.

## Data and verification

- No database specification. Keep existing storage schema and snapshots unless tests prove a minimal compatible field adjustment is required; preserve all previous saves and bootstrap late-hydration merge guarantees.
- Checks: `npm test -- --runInBand --watchman=false tests/features/events-notifications-profile.behavior.test.tsx -t '...'` for the four focused cases; `npm test -- --runInBand --watchman=false tests/features/events-notifications-profile.behavior.test.tsx`; `npm test -- --runInBand --watchman=false`; `npx tsc --noEmit`; `npm run lint`; `npx expo export`.
- Manual iPhone 16e checks remain permission grant/denial, local delivery, foreground recovery, and Events/Profile/Notifications review. No device result is inferred from automated tests.

## Risks

- Native API failures can leave scheduled requests that must remain visible as unresolved rather than reporting success.
- Queue recovery must not race bootstrap hydration or overwrite user saves created during a delayed pass.
- AppState listeners and queue state must be reset between tests to keep test order independent.
