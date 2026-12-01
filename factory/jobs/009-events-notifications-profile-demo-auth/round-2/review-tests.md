VERDICT: PASS
TOTALS: total=26 pass=23 fail=0 blocked=0 manual=3
REPEAT: no

| ID | Perspective | Status | Method used | Evidence / note |
|----|-------------|--------|-------------|-----------------|
| TC-01 | Functional | PASS | full Jest + source trace | Event cards use Gurugram demo data, DEMO labels, and supplied illustrations. |
| TC-02 | Functional | PASS | Jest selection/search tests | Category/date filters work; past events stay out of upcoming/search results. |
| TC-03 | Functional | PASS | Jest component + bootstrap tests | Event saves persist in AsyncStorage and appear in Profile/Saved state. |
| TC-04 | Functional | PASS | Jest + reminder code trace | Past events remain in Past; stale reminders are cancelled. |
| TC-05 | Functional | PASS | source trace + full Jest | Cached unavailable events show “No longer available” and remove action. |
| TC-06 | Functional | PASS | component/bootstrap tests | Demo session persists; sign-in has no credential fields or network request. |
| TC-07 | Functional | PASS | source trace + tests | Sign-out clears only demo session; event and place saves remain. |
| TC-08 | Functional | PASS | component tests + source trace | Profile exposes appearance, notification preferences, save counts, and session action. |
| TC-09 | Functional | PASS | Notifications component test | Opening one reminder marks it read; another reminder stays unread. |
| TC-10 | Functional | PASS | Notifications component test | For you requires a category; turning it off leaves Updates separate. |
| TC-11 | Functional | PASS | reminder adapter test | Permission is requested only inside the explicit reminder action. |
| TC-12 | Functional | PASS | reminder eligibility/scheduler tests | Only saved upcoming events schedule; unsave/past cancels reminder. |
| TC-13 | Functional | MANUAL | iPhone 16e | Native permission denial and continued browse/save need iOS runtime check. |
| TC-14 | Functional | PASS | source trace + full Jest | Theme is stored separately; event selection does not depend on theme. |
| TC-15 | Functional | PASS | event/storage/reminder tests | Pure event, session, storage, preference, and permission logic covered. |
| TC-16 | Edge/boundary | PASS | scratch boundary test | Before, exact-start, and after-start event boundaries classify consistently. |
| TC-17 | Negative/invalid input | PASS | scratch + selection tests | Invalid times/categories and empty interests do not create replacement results. |
| TC-18 | Error handling | PASS | bootstrap tests | Storage failure/timeout uses defaults and late hydration preserves intervening saves. |
| TC-19 | Error handling | PASS | reminder adapter + UI tests | Denial/scheduling failure keeps saves and shows honest retry guidance. |
| TC-20 | UI/UX | MANUAL | iPhone 16e simulator | Screen layout, font sizes, tap targets, and empty/error states need visual review. |
| TC-21 | Security/access | PASS | component tests + source trace | Guest browsing remains open; demo flow requests/sends/stores no credentials. |
| TC-22 | Offline/sync | PASS | source trace + persistence tests | Data stays local in AsyncStorage; Task 9 adds no backend or sync calls. |
| TC-23 | Data integrity | PASS | source trace + component tests | Events and local reminders are labelled; no invented event claims render. |
| TC-24 | Regression | PASS | full Jest command | `npm test -- --runInBand --watchman=false`: 25 suites, 160 tests passed (builder run). |
| TC-25 | Performance | PASS | bootstrap timeout/race tests | Cold-start hydration fallback is bounded and late result merges safely. |
| TC-26 | Functional | MANUAL | iPhone 16e | Native permission grant and scheduled local notification delivery need device check. |

## Findings

None. Round 1 TC-09 failure is fixed and covered by a test that opens one reminder and asserts another remains unread.

## Manual steps

1. **TC-13:** On iPhone 16e, reset PulseCity notification permission in Settings. Save an upcoming event, tap **Remind me**, deny permission, then browse and save another event. Confirm app explains denial, schedules no reminder, and browsing/saving still work.
2. **TC-20:** On iPhone 16e simulator, inspect Events, Profile, Notifications, demo sign-in, and empty/error states. Confirm text is readable, inputs are at least 16 pt, targets are at least 44 pt, and nothing clips.
3. **TC-26:** Allow notifications, save a controlled upcoming event, tap **Remind me**, and wait for its start time. Confirm permission appears only after the action, iOS delivers the reminder, and Updates shows that local reminder.
