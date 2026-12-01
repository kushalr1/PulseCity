# Build — 009-events-notifications-profile-demo-auth — round 8

## Changed files

`git status --porcelain` inventory (factory files excluded):

- `.gitignore` — existing dirty work
- `docs/DESIGN.md` — existing dirty work
- `docs/HANDOFF.md` — existing dirty work
- `docs/TASKS.md` — existing dirty work
- `src/app/(tabs)/events.tsx` — existing dirty work
- `src/app/(tabs)/index.tsx` — existing dirty work
- `src/app/(tabs)/map.tsx` — existing dirty work
- `src/app/(tabs)/profile.tsx` — existing dirty work
- `src/app/_layout.tsx` — existing dirty work
- `src/features/city-world/application/city-world-logic.ts` — existing dirty work
- `src/features/city-world/presentation/city-world-screen.tsx` — existing dirty work
- `src/features/home/application/city-world-transition.ts` — existing deletion
- `src/features/home/application/scene-preloader.ts` — existing dirty work
- `src/features/home/application/scene-transition-opacity.ts` — existing dirty work
- `src/features/home/domain/home-events.ts` — existing dirty work
- `src/features/home/presentation/city-scene.tsx` — existing dirty work
- `src/features/home/presentation/city-world-transition-overlay.tsx` — existing deletion
- `src/features/home/presentation/home-screen.tsx` — existing dirty work
- `src/features/home/presentation/scene-transition-layer.tsx` — existing dirty work
- `src/features/home/presentation/window-lights-canvas.tsx` — existing dirty work
- `src/features/home/presentation/winter-city-scene.tsx` — existing dirty work
- `src/features/places/application/explore-search.ts` — existing dirty work
- `src/features/places/presentation/saved-screen.tsx` — existing dirty work
- `src/features/storage/storage-schema.ts` — existing dirty work
- `src/providers/app-bootstrap-provider.tsx` — starts reminder recovery after successful hydration and on foreground; exposes latest-state access and current recovery result
- `src/providers/app-bootstrap.ts` — existing dirty work
- `src/providers/city-world-mood-provider.tsx` — existing dirty work
- `src/providers/city-world-transition-provider.tsx` — existing deletion
- `src/app/notifications.tsx` — existing dirty work
- `src/app/sign-in.tsx` — existing dirty work
- `src/features/events/application/event-reminders.ts` — shared serialized queue, event lock, native OS schedule reconciliation
- `src/features/events/presentation/events-screen.tsx` — queues saves/reminders, reads latest state at execution, renders recovery results and honest failure/retry statuses
- `src/features/map/` — existing dirty work
- `src/features/profile/` — existing dirty work
- `src/features/home/application/qa-mood-script.ts` — existing dirty work
- `tests/app-bootstrap.behavior.test.tsx` — existing dirty work
- `tests/features/city-world-approved-layout.behavior.test.tsx` — existing dirty work
- `tests/features/city-world-transition-model.behavior.test.tsx` — existing deletion
- `tests/features/city-world.behavior.test.tsx` — existing dirty work
- `tests/features/home-screen.behavior.test.tsx` — existing dirty work
- `tests/features/scene-transition-log.behavior.test.tsx` — existing dirty work
- `tests/features/scene-transition-opacity.behavior.test.tsx` — existing dirty work
- `tests/home-content.behavior.test.tsx` — existing dirty work
- `tests/navigation/navigation-shell.test.mjs` — existing dirty work
- `tests/navigation/saved-flow.behavior.test.tsx` — existing dirty work
- `tests/saved-state.behavior.test.tsx` — existing dirty work
- `tests/features/events-notifications-profile.behavior.test.tsx` — deterministic storage reset plus TC-16–19 lifecycle/queue/reconciliation coverage
- `tests/features/events-reminders.behavior.test.tsx` — existing dirty work
- `tests/features/events-selection.behavior.test.tsx` — existing dirty work
- `tests/features/map-zoom.behavior.test.tsx` — existing dirty work
- `tests/features/qa-mood-script.behavior.test.tsx` — existing dirty work
- `tests/features/scene-focus-pause.behavior.test.tsx` — existing dirty work

## What was done

Moved reminder recovery into the reminder service and made it reconcile the OS schedule by stable `eventId`; it cancels native requests for unsaved/expired items and duplicates, keeps one canonical request for saved upcoming events, and treats persisted reminder metadata as cache. The bootstrap provider starts recovery only after real hydration and on foreground return, and only the newest pass updates visible status. Event save and reminder mutations are serialized and read latest state when their queue item begins. Added explicit test storage resets and queue drain helpers. No backend, JWT, credentials, or server push were introduced.

## Per criterion

- AC-1–15: existing Task 9 behavior remains; automated checks partially cover it. Full-file behavior suite is currently red, so regression acceptance is not confirmed.
- TC-16: partial — isolated focused run passes; full behavior file fails waiting for native recovery call.
- TC-17: partial — isolated focused run passes; full behavior file fails waiting for native recovery call.
- TC-18: partial — queue serialization and synchronous per-event lock covered by test; not all planned schedule/cancel/recovery/expiry actions are exercised together.
- TC-19: partial — focused run passes; full behavior file fails before the mocked old recovery begins.
- Expired-event cleanup remains a gap: queue architecture must own the prior cleanup path; current implementation handles expiry while reconciling OS reminders but does not implement the plan's separate saved-event expiry/move-to-Past action.
- Manual iPhone TC-13, TC-20, and TC-26 remain unverified.

## Round 8 responses

- Feedback-7 requires recovery after successful hydration and on foreground, not arbitrary state updates — implemented in `src/providers/app-bootstrap-provider.tsx`.
- OS scheduled requests must be truth, matched by `eventId`, with duplicates and unsaved/expired requests cancelled — implemented in `event-reminders.ts`.
- All reminder work must share a serialized queue with synchronous per-event locks and fresh state — schedule/cancel UI work and recovery use the queue; test verifies fresh state and lock behavior. Explicit expiry action is not yet implemented (see criterion above).
- Recovery must finish and newest pass wins — service returns a finished result on errors; provider gates publishing by pass ID.
- Tests must reset mocks/storage/queue and drain — storage backing map, notification mocks and queue reset in `beforeEach`; queue is drained in teardown/helper.
- Declined no findings; full-suite order dependence remains unresolved and is reported as RED.

## Build & tests run

- `npx tsc --noEmit` → passed.
- `npm run lint` → passed with no warnings after removing an unused variable.
- `npm test -- --runInBand --watchman=false --silent tests/features/events-notifications-profile.behavior.test.tsx -t 'TC-16|TC-17|TC-18|TC-19'` → passed, 4 passed / 19 skipped.
- `npm test -- --runInBand --watchman=false --silent tests/features/events-notifications-profile.behavior.test.tsx` → failed, 7 failed / 16 passed. Failures: rapid reminder taps cannot find “Remind me for Acoustic Evenings”; recovery tests cannot observe `getAllScheduledNotificationsAsync`; TC-19 never receives the first pass callback.
- `npm test -- --runInBand --watchman=false --silent --randomize --seed=742 tests/features/events-notifications-profile.behavior.test.tsx` → failed, 21 failed / 2 passed. Reordered failures include storage `disk full` mock leakage and tests unable to render expected controls/recovery.
- `npx expo export` → passed; iOS, Android and web bundles produced (`dist/`).

## Pending user steps

- None. The build is RED due behavior tests; no command was blocked.

## Notes for reviewers

Do not treat isolated test success or bundle export as a passing Task 9. Resolve mock/order leakage and ordinary/randomized behavior suite failures, then implement and test the planned expiry cleanup. Manual iPhone checks have not been performed in this round.
