VERDICT: CHANGES
TOTALS: total=26 pass=22 fail=1 blocked=0 manual=3
REPEAT: no

| ID | Perspective | Status | Method used | Evidence / note |
|----|-------------|--------|-------------|-----------------|
| TC-01 | Functional | PASS | harness + component test | Gurugram demo event cards use event illustrations and DEMO labels. |
| TC-02 | Functional | PASS | harness + selection/search tests | Category/date selection works; past events excluded from Explore search. |
| TC-03 | Functional | PASS | harness + component/storage tests | Saved events persist in versioned AsyncStorage and saved state updates. |
| TC-04 | Functional | PASS | harness + code trace | Past events remain in Past; stale event reminder IDs are cancelled. |
| TC-05 | Functional | PASS | harness + code trace | Cached saved event shows “No longer available” and a remove action. |
| TC-06 | Functional | PASS | harness + component/bootstrap tests | Demo-only sign-in persists; no credential fields or network calls. |
| TC-07 | Functional | PASS | harness + code trace | Sign-out only clears demoSignedIn; saved events and places remain. |
| TC-08 | Functional | PASS | harness + component/source trace | Profile exposes appearance, notification settings, saved counts, and session action. |
| TC-09 | Functional | FAIL | harness + code trace | Inbox marks all reminders read on mount; reminder cards have no item action. |
| TC-10 | Functional | PASS | harness + component test | For you requires a selected category; toggling it leaves Updates separate. |
| TC-11 | Functional | PASS | harness + adapter test/source trace | Permission request is in explicit reminder scheduling path, not launch. |
| TC-12 | Functional | PASS | harness + adapter/source trace | Only saved upcoming events qualify; unsave/past cancels local reminders. |
| TC-13 | Functional | MANUAL | iPhone 16e steps below | Native permission denial and continued browsing/save need device verification. |
| TC-14 | Functional | PASS | harness + source trace | Theme is persisted separately; event selection does not depend on theme. |
| TC-15 | Functional | PASS | harness + focused tests | Event, storage, notification preference, and reminder logic suites pass. |
| TC-16 | Edge/boundary | PASS | harness scratch test | Before, exact-start, and after-start boundary cases pass deterministically. |
| TC-17 | Negative/invalid input | PASS | harness scratch + selection tests | Invalid dates/categories and empty interests are handled without substitute facts. |
| TC-18 | Error handling | PASS | harness + bootstrap tests | Storage failure/timeout defaults and late-hydration save merge are covered. |
| TC-19 | Error handling | PASS | harness + adapter test/source trace | Permission/scheduler failure leaves saves intact and shows retry guidance. |
| TC-20 | UI/UX | MANUAL | iPhone 16e steps below | Visual layout, font size, and tap-target measurement need simulator review. |
| TC-21 | Security/access | PASS | harness + source trace | Demo sign-in requests/sends no credentials; guest browsing remains available. |
| TC-22 | Offline/sync | PASS | code trace | AsyncStorage is local-only; no backend/sync calls. Airplane-mode run not done. |
| TC-23 | Data integrity | PASS | harness + source trace | Event cards/inbox label demo data; no invented claims are rendered. |
| TC-24 | Regression | PASS | existing test suite | `npm test -- --runInBand --watchman=false`: 25 suites, 156 tests passed. |
| TC-25 | Performance | PASS | harness + bootstrap tests | Hydration timeout/failure/race tests pass; startup fallback is bounded. |
| TC-26 | Functional | MANUAL | iPhone 16e steps below | Native notification permission and delivery require physical iOS runtime. |

## Findings
- [build] TC-09 — `notifications-screen.tsx:33-36` marks every reminder read as soon as inbox mounts; `:48` renders reminder rows as non-interactive Views. Expected item-specific read-on-open and unread-dot clearing; actual state clears in bulk on entry.

## Manual steps
1. TC-13: On iPhone 16e, reset PulseCity notification permission in iOS Settings. Open an event, save it, tap Remind me, deny permission, then browse and save another event. Expected: no reminder is scheduled; app explains denial and browse/save still work.
2. TC-20: On iPhone 16e simulator, inspect Events, Profile, Notifications, demo sign-in, and empty/error states. Check readable labels, inputs at least 16 pt, and every tappable control at least 44 pt. Expected: approved layout with no clipped or unreadable controls.
3. TC-26: Allow notifications, save a controlled event scheduled shortly ahead, tap Remind me, and wait. Expected: permission appears only after the action; iOS delivers at the scheduled time and Updates shows only the genuine local reminder.
