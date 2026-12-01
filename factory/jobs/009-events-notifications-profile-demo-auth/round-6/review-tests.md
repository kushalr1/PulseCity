VERDICT: CHANGES
TOTALS: total=27 pass=22 fail=1 blocked=0 manual=4
REPEAT: no

| ID | Perspective | Status | Method used | Evidence / note |
|----|-------------|--------|-------------|-----------------|
| TC-01 | Functional | PASS | harness + component test/source trace | Gurugram demo labels and supplied illustrations are present. |
| TC-02 | Functional | PASS | harness + event selection tests | Upcoming filters work; past events stay out of search. |
| TC-03 | Functional | PASS | harness + persistence tests | Event saves persist and update saved summary. |
| TC-04 | Functional | PASS | harness + source trace | Past saved events remain; stale reminders are cancelled. |
| TC-05 | Functional | PASS | harness + source trace | Missing event keeps cached identity and remove action. |
| TC-06 | Functional | PASS | harness + component/bootstrap tests | Demo session persists; no credential fields or auth request. |
| TC-07 | Functional | PASS | harness + source trace | Sign-out clears demo session and preserves saves. |
| TC-08 | Functional | PASS | harness + component/source tests | Profile settings, saved summary, and session actions present. |
| TC-09 | Functional | PASS | harness + component tests | Inbox read state updates per reminder. |
| TC-10 | Functional | PASS | harness + component tests | For you needs opt-in category; Updates remains separate. |
| TC-11 | Functional | PASS | harness + adapter/source tests | Permission request occurs only during reminder action. |
| TC-12 | Functional | PASS | harness + reminder tests | Saved-event eligibility, cancellation, and retry path covered. |
| TC-13 | Functional | MANUAL | iPhone 16e | Native denial flow and continued browse/save not exercised. |
| TC-14 | Functional | PASS | harness + source trace | Theme setting does not alter event selection. |
| TC-15 | Functional | PASS | full Jest via harness | Event, reminder, storage, and permission tests pass. |
| TC-16 | Edge/boundary | PASS | harness boundary test | Before/equal/after event start classify consistently. |
| TC-17 | Negative/invalid input | PASS | harness + selection tests | Invalid dates/categories rejected without invented facts. |
| TC-18 | Error handling | PASS | harness + bootstrap tests | Hydration fallback and late-result merge covered. |
| TC-19 | Error handling | PASS | harness + adapter/UI tests | Permission/scheduler failure preserves event save and retry guidance. |
| TC-20 | UI/UX | MANUAL | iPhone 16e simulator | New screen layout, font/target sizes, empty/error states need visual review. |
| TC-21 | Security/access | PASS | harness + source trace | Guest browsing works; no credentials requested, sent, or stored. |
| TC-22 | Offline/sync | MANUAL | iPhone or simulator | Airplane-mode save, restart, and sign-out flow not run on device. |
| TC-23 | Data integrity | PASS | harness + source trace | Demo labels present; no fabricated event claims found. |
| TC-24 | Regression | PASS | full Jest via harness | Navigation/save regression suite passed; Home bell opens inbox. |
| TC-25 | Performance | PASS | harness + bootstrap tests | Startup timeout and late-hydration merge behavior covered. |
| TC-26 | Functional | MANUAL | iPhone 16e | Native permission grant and actual notification delivery not exercised. |
| TC-27 | Error handling | FAIL | full Jest + targeted test/source trace | Regression covers schedule-write + cancel failure, remount recovery, retry, duplicate block; does not unsave or retry schedule. |

## Findings

- [build] TC-27 — Test `orphan reminder is recovered by eventId after Events unmounts and the app restarts` simulates a reminder metadata write failure followed by native cancellation failure during reminder creation, not while unsaving. It verifies remount recovery by `eventId` and successful retry cancellation. It checks that no duplicate schedule occurred while the recovered reminder remained active, but never attempts to schedule the event again. Expected: exercise the specified unsave-triggered double failure, then retry cancellation and attempt scheduling again while unresolved to prove duplicate blocking. Actual: only creation failure is exercised and no retry-schedule action is attempted. Relevant test: `tests/features/events-notifications-profile.behavior.test.tsx`, `orphan reminder is recovered by eventId after Events unmounts and the app restarts`; implementation path: `src/features/events/presentation/events-screen.tsx`.

## Checks run

- `node factory/jobs/009-events-notifications-profile-demo-auth/test-scratch/run_all.cjs` — exited 0; 22 automatable TC-01–12, TC-14–19, TC-21, TC-23–25 reported PASS; TC-13, TC-20, TC-22, TC-26 reported MANUAL. Harness invokes `npm test -- --runInBand --watchman=false` once; Jest exited 0.
- Inspected TC-27 test and changed Events recovery/cancellation path. Regression does not fully prove the new TC-27 criterion.
- Builder reports 25 Jest suites / 167 tests, TypeScript, lint, Expo export, and diff check pass for round 6. These other checks were not rerun by tester.

## Manual steps

1. **TC-13:** On iPhone 16e, reset notification permission. Save an upcoming event, tap **Remind me**, deny permission, then browse and save another event. Confirm denial explanation and continued browse/save.
2. **TC-20:** On iPhone 16e simulator, inspect Events, Profile, Notifications, demo sign-in, and empty/error states. Confirm inputs are at least 16 pt, targets at least 44 pt, and no clipping.
3. **TC-22:** Enable airplane mode. Save a place and event, restart PulseCity, and sign out. Confirm local saves and cached names remain available without backend sync.
4. **TC-26:** On iPhone 16e, allow notifications, save an upcoming event, tap **Remind me**, and confirm iOS delivers the local reminder and Updates reflects it.
