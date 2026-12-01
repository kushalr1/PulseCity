
## Round 2 — 009-events-notifications-profile-demo-auth

Fixed all round-1 build findings. Home upcoming event selection now refreshes on focus and every minute while focused; inbox marks reminders read individually on tap; Profile notification settings routes to For you; failed For you preference persistence is disclosed. Added regression coverage. Focused tests passed (2 suites / 15 tests), full test suite passed (25 / 160), `npx tsc --noEmit`, `npm run lint`, and `npx expo export` passed. Native iPhone notification checks remain pending. No real auth/backend/credentials were added.

## Round 4 — 009-events-notifications-profile-demo-auth

Addressed feedback-4 and all round-3 persistence findings. If reminder metadata storage fails after scheduling, cancel the new native notification, restore the prior reminder list, and report cancellation; if native cancellation itself fails, warn that it may still arrive. Failed read-state writes restore unread state and show retry guidance. Failed For you save/unsave writes restore the previous bookmark and explain the failure. Corrected build.md to stop citing a nonexistent round-1 build artifact. Added storage-failure regression tests. Full checks: 25 suites / 164 tests, TypeScript, lint, and Expo export (iOS/Android/web) all passed. TC-13, TC-20, TC-26 remain manual and unverified; no real auth/backend/JWT added.

## Round 5 — 009-events-notifications-profile-demo-auth

Made uncertain reminder IDs actionable: failed cancellation offers Retry cancel and blocks duplicate scheduling until resolved. Event unsave does not proceed if cancellation fails; if storage fails after cancellation, restores the saved event and removes cancelled reminder metadata. Added regression tests for cancellation retry/no duplicate and unsave storage rollback. Checks: full Jest 25 suites / 166 tests, TypeScript, lint, Expo export iOS/Android/web all passed. No real auth/backend/JWT added; manual TC-13/20/26 remain unverified.

## Round 6 — 009-events-notifications-profile-demo-auth

Added Expo scheduled-notification reconciliation on Events mount, keyed by stable eventId, so orphaned local reminder IDs can be restored after route unmount/app restart. Recovered reminders persist when possible; retry-cancel remains available and duplicate scheduling stays blocked during unresolved recovery. Added TC-27 restart/unmount regression. Checks: 25 Jest suites / 167 tests, TypeScript, lint, Expo export (iOS/Android/web), and `git diff --check` passed. TC-13/20/26 remain manual iPhone checks. No auth/backend/JWT added.

## Round 7 — 009-events-notifications-profile-demo-auth

Added reconciliation of duplicate OS requests by stable eventId, a synchronous per-event scheduling lock, explicit stale-reminder UI, and expanded duplicate/rapid-tap/TC-27 tests. TypeScript, lint, and `git diff --check` pass. Focused reminder behavior suite remains RED: 3 of 4 selected recovery tests fail when grouped (rapid-tap passes); investigate async recovery ordering before acceptance. No device checks claimed; no auth/backend/JWT added.

## Round 8

Moved notification reconciliation into the shared reminder queue/service, added native schedule reconciliation keyed by eventId, foreground/hydration lifecycle wiring, queue-based event actions using latest state, and explicit fake storage reset. TypeScript and lint pass; TC-16–19 pass when focused; Expo export passes for iOS/Android/web. Ordinary behavior file fails (7/23) and randomized seed 742 fails (21/23), mostly order-dependent storage/mock and recovery setup failures. Separate expiry/move-to-Past action remains incomplete. No device checks or backend/auth work performed.
