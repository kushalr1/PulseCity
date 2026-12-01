VERDICT: PASS
TOTALS: total=26 pass=22 fail=0 blocked=0 manual=4
REPEAT: no

| ID | Perspective | Status | Method used | Evidence / note |
|----|-------------|--------|-------------|-----------------|
| TC-01 | Functional | PASS | all-case harness + source trace | Harness pass; demo event header, labels, and illustration registry verified. |
| TC-02 | Functional | PASS | all-case harness + existing tests | Event selection and Explore search tests pass; past events excluded. |
| TC-03 | Functional | PASS | existing component/bootstrap tests + persistence check | Failed For-you save/unsave restores prior bookmark and shows feedback. |
| TC-04 | Functional | PASS | existing tests + source trace | Past saved events remain visible; stale reminders are cancelled. |
| TC-05 | Functional | PASS | all-case harness + source trace | Missing saved event retains cached identity and remove action. |
| TC-06 | Functional | PASS | existing component/bootstrap tests | Demo session persists; sign-in has no credential inputs or network calls. |
| TC-07 | Functional | PASS | existing tests + source trace | Sign-out clears only demo session; saved places/events remain. |
| TC-08 | Functional | PASS | existing component tests + source trace | Profile controls and guest/demo actions are present. |
| TC-09 | Functional | PASS | existing component test + persistence check | Failed read-state write restores unread state and displays retry guidance. |
| TC-10 | Functional | PASS | existing component tests | For you requires a category; disabling it leaves Updates separate. |
| TC-11 | Functional | PASS | existing reminder adapter tests + source trace | Permission request occurs only through explicit reminder action. |
| TC-12 | Functional | PASS | existing component test + persistence check | Failed reminder-ID write cancels new native reminder and reports outcome. |
| TC-13 | Functional | MANUAL | iPhone 16e | Native permission denial and continued browse/save not exercised here. |
| TC-14 | Functional | PASS | all-case harness + source trace | Theme state is independent from event selection. |
| TC-15 | Functional | PASS | full Jest suite | Event, reminder, storage, preference, and permission tests pass. |
| TC-16 | Edge/boundary | PASS | carried from r3; files unchanged | Boundary test covers before, exact-start, and after event start. |
| TC-17 | Negative/invalid input | PASS | carried from r3; files unchanged | Invalid dates/categories are rejected without invented replacement data. |
| TC-18 | Error handling | PASS | full Jest suite + source trace | Hydration failure/timeout defaults and late merge tests pass. |
| TC-19 | Error handling | PASS | existing reminder adapter/UI tests | Permission and scheduler failures preserve event saves and explain status. |
| TC-20 | UI/UX | MANUAL | iPhone 16e simulator | New screens, input sizes, target sizes, and empty/error states need visual review. |
| TC-21 | Security/access | PASS | existing component tests + source trace | Guest browse works; demo flow stores/sends no credentials. |
| TC-22 | Offline/sync | MANUAL | iPhone or simulator | Airplane-mode persistence/restart flow was not run on a device. |
| TC-23 | Data integrity | PASS | all-case harness + source trace | Gurugram demo labels present; no fabricated event claims found. |
| TC-24 | Regression | PASS | `run_all.cjs` | Full Jest command exited 0; Home bell opens Notifications. |
| TC-25 | Performance | PASS | existing bootstrap tests | Startup timeout and late-hydration merge behavior covered. |
| TC-26 | Functional | MANUAL | iPhone 16e | Native permission grant and actual local notification delivery not exercised. |

## Checks run

- `node factory/jobs/009-events-notifications-profile-demo-auth/test-scratch/run_all.cjs` — PASS; full existing Jest command ran once and all-case harness reported 22 PASS, 4 MANUAL.
- `node factory/jobs/009-events-notifications-profile-demo-auth/test-scratch/persistence-failure-check.cjs` — PASS; TC-12, TC-09, and TC-03 checks all pass.
- Builder reports `npm test -- --runInBand --watchman=false` — 25 suites / 164 tests passed; `npx tsc --noEmit`, `npm run lint`, and `npx expo export` passed in round 4.

## Manual steps

1. **TC-13:** On iPhone 16e, reset notification permission. Save an upcoming event, tap **Remind me**, deny permission, then browse and save another event. Confirm explanation and continued browse/save.
2. **TC-20:** On iPhone 16e simulator, inspect Events, Profile, Notifications, demo sign-in, and empty/error states. Confirm inputs ≥16 pt, targets ≥44 pt, and no clipping.
3. **TC-22:** Turn on airplane mode. Save a place and event, restart PulseCity, and sign out. Confirm local saves and cached names remain available without a backend request.
4. **TC-26:** On iPhone 16e, allow notifications, save an upcoming event, tap **Remind me**, and confirm iOS delivers the local reminder and Updates shows it.

## Findings

None in automated or source-trace checks for this round. Device-only checks remain manual as listed above.
