VERDICT: PASS
TOTALS: total=26 pass=22 fail=0 blocked=0 manual=4
REPEAT: no

| ID | Perspective | Status | Method used | Evidence / note |
|----|-------------|--------|-------------|-----------------|
| TC-01 | Functional | PASS | harness + component test/source trace | Gurugram demo labels and event illustrations verified. |
| TC-02 | Functional | PASS | harness + existing tests | Category/date selection works; past events stay out of upcoming/search. |
| TC-03 | Functional | PASS | harness + component/bootstrap tests | Save persists; failed For-you save/unsave restores prior state with feedback. |
| TC-04 | Functional | PASS | harness + source trace | Past saved events remain listed; stale reminders are cancelled. |
| TC-05 | Functional | PASS | harness + source trace | Missing event keeps cached identity and remove action. |
| TC-06 | Functional | PASS | component/bootstrap tests + source trace | Demo session persists; no credentials or network auth. |
| TC-07 | Functional | PASS | tests + source trace | Sign-out clears demo session and keeps saved places/events. |
| TC-08 | Functional | PASS | component tests + source trace | Profile actions and saved summary are present. |
| TC-09 | Functional | PASS | component test + persistence failure test | Failed read write restores unread state and shows feedback. |
| TC-10 | Functional | PASS | component tests | For you requires category; Updates stays separate. |
| TC-11 | Functional | PASS | reminder adapter test + trace | Permission request starts only on reminder action. |
| TC-12 | Functional | PASS | component tests + persistence failure tests | Retry cancel resolves uncertain ID; duplicate scheduling blocked; unsave state consistent. |
| TC-13 | Functional | MANUAL | iPhone 16e | Native permission denial and continued browse/save not exercised. |
| TC-14 | Functional | PASS | source trace + harness | Theme preference does not change event selection. |
| TC-15 | Functional | PASS | full Jest suite via harness | Event, reminder, storage, preference, and permission tests pass. |
| TC-16 | Edge/boundary | PASS | scratch boundary test | Before/equal/after event start classify consistently. |
| TC-17 | Negative/invalid input | PASS | scratch + selection tests | Invalid dates/categories rejected without invented facts. |
| TC-18 | Error handling | PASS | bootstrap tests | Hydration fallback and late-result merge covered. |
| TC-19 | Error handling | PASS | reminder adapter/UI tests | Permission or scheduler failure preserves save and gives retry guidance. |
| TC-20 | UI/UX | MANUAL | iPhone 16e simulator | New-screen layout, font/target sizes, and empty/error states need visual review. |
| TC-21 | Security/access | PASS | component tests + source trace | Guest browsing works; demo flow requests/stores/sends no credentials. |
| TC-22 | Offline/sync | MANUAL | iPhone or simulator | Airplane-mode save, restart, and sign-out flow not run on device. |
| TC-23 | Data integrity | PASS | harness + source trace | Gurugram demo labels present; no fabricated event claims found. |
| TC-24 | Regression | PASS | full Jest suite via harness | Existing navigation/save flows pass; Home bell opens Notifications. |
| TC-25 | Performance | PASS | bootstrap tests | Startup timeout and late-hydration merge behavior covered. |
| TC-26 | Functional | MANUAL | iPhone 16e | Native permission grant and actual local delivery not exercised. |

## Checks run

- `node factory/jobs/009-events-notifications-profile-demo-auth/test-scratch/run_all.cjs` — PASS; all 22 automatable cases pass and the full Jest command it invokes exits 0.
- Builder reports `npm test -- --runInBand --watchman=false` — 25 suites / 166 tests passed; `npx tsc --noEmit`, `npm run lint`, and `npx expo export` passed for round 5.
- New component tests cover storage-write rejection during reminder-ID persistence, failed native cancellation/retry without duplicate scheduling, event-unsave rollback, read-state rollback, and For-you bookmark rollback.

## Findings

None in automated or source-trace checks for this round. Device-only checks remain manual below.

## Manual steps

1. **TC-13:** On iPhone 16e, reset notification permission. Save an upcoming event, tap **Remind me**, deny permission, then browse and save another event. Confirm denial explanation and continued browse/save.
2. **TC-20:** On iPhone 16e simulator, inspect Events, Profile, Notifications, demo sign-in, and empty/error states. Confirm inputs are at least 16 pt, targets at least 44 pt, and no clipping.
3. **TC-22:** Enable airplane mode. Save a place and event, restart PulseCity, and sign out. Confirm local saves and cached names remain available without a backend request.
4. **TC-26:** On iPhone 16e, allow notifications, save an upcoming event, tap **Remind me**, and confirm iOS delivers the local reminder and Updates shows it.
