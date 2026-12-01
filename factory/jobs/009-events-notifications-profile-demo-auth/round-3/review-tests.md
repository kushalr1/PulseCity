VERDICT: CHANGES
TOTALS: total=26 pass=20 fail=3 blocked=0 manual=3
REPEAT: no

| ID | Perspective | Status | Method used | Evidence / note |
|----|-------------|--------|-------------|-----------------|
| TC-01 | Functional | PASS | all-case harness + source trace | Full Jest harness passed; demo labels and event illustrations are wired. |
| TC-02 | Functional | PASS | all-case harness + selection tests | Filters work; past events stay out of upcoming and search. |
| TC-03 | Functional | FAIL | persistence-failure source audit | For-you save path ignores `updateState` result; no failure feedback. |
| TC-04 | Functional | PASS | all-case harness + source trace | Past saves remain available and stale reminders are cancelled. |
| TC-05 | Functional | PASS | all-case harness + source trace | Missing saved events show cached identity and remove action. |
| TC-06 | Functional | PASS | component/bootstrap tests | Demo session persists; sign-in requests no credentials. |
| TC-07 | Functional | PASS | source trace + tests | Sign-out clears session only; saves remain. |
| TC-08 | Functional | PASS | component tests + source trace | Profile exposes appearance, notification settings, saves, and session action. |
| TC-09 | Functional | FAIL | persistence-failure source audit | Reminder read write result is ignored; failed storage still appears read this visit. |
| TC-10 | Functional | PASS | Notifications component test | For you needs a category; Updates stays separate. |
| TC-11 | Functional | PASS | reminder adapter test | Permission request starts only from reminder action. |
| TC-12 | Functional | FAIL | persistence-failure source audit | If reminder record write fails, native notification remains scheduled without a stored ID. |
| TC-13 | Functional | MANUAL | iPhone 16e | Native permission denial and continued browse/save need iOS runtime check. |
| TC-14 | Functional | PASS | source trace + tests | Theme is separate from event selection. |
| TC-15 | Functional | PASS | unit/component suites | Event, reminder, storage, preference, and permission logic tests pass. |
| TC-16 | Edge/boundary | PASS | scratch boundary test | Before, exact-start, and after-start boundaries classify consistently. |
| TC-17 | Negative/invalid input | PASS | scratch + selection tests | Invalid dates/categories do not generate replacement facts. |
| TC-18 | Error handling | PASS | bootstrap tests | Failure/timeout defaults and late-hydration merge pass. |
| TC-19 | Error handling | PASS | reminder adapter + UI tests | Permission/scheduler failure preserves saves and shows retry guidance. |
| TC-20 | UI/UX | MANUAL | iPhone 16e simulator | Layout, 16 pt inputs, 44 pt targets, and empty/error states need review. |
| TC-21 | Security/access | PASS | component tests + source trace | Guest browsing works; demo flow sends/stores no credentials. |
| TC-22 | Offline/sync | PASS | source trace + persistence tests | State stays local; Task 9 adds no backend or cross-device sync. |
| TC-23 | Data integrity | PASS | source trace + component tests | Gurugram demo labels remain; no fabricated event claims found. |
| TC-24 | Regression | PASS | full test harness | `run_all.cjs` exited 0; nested full Jest command passed. |
| TC-25 | Performance | PASS | bootstrap tests | Hydration timeout and late-result race tests pass. |
| TC-26 | Functional | MANUAL | iPhone 16e | Permission grant and actual local notification delivery need device check. |

## Findings

- [build] TC-12 — `events-screen.tsx` schedules the native notification, then writes its ID. When `updateState` returns false, the code only says the status could not be saved; it does not cancel the notification. Expected: cancel it and state no reminder remains. Actual: orphan notification stays scheduled.
- [build] TC-09 — `notifications-screen.tsx` calls `updateState` for per-item read but ignores its result. Expected: restore unread state or explain failed persistence. Actual: item appears read until restart.
- [build] TC-03 — For-you suggestion save/unsave in `notifications-screen.tsx` ignores `updateState` result. Expected: report failed save. Actual: no feedback; user can believe save persisted.

## Manual steps

1. **TC-13:** On iPhone 16e, reset PulseCity notification permission. Save an upcoming event, tap **Remind me**, deny permission, then browse and save another event. Confirm denial explanation and continued browsing/saving.
2. **TC-20:** On iPhone 16e simulator, inspect Events, Profile, Notifications, demo sign-in, and empty/error states. Confirm readable text, inputs ≥16 pt, targets ≥44 pt, and no clipping.
3. **TC-26:** Allow notifications, save an upcoming event, tap **Remind me**, and confirm iOS delivers it at event start and Updates shows the genuine reminder.
