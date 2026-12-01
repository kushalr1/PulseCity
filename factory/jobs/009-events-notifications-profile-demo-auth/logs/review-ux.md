
## Round 1

VERDICT: CHANGES

Found three material flow issues: opening inbox marks every reminder read, Profile Notifications shortcut opens Updates instead of For you preferences, and failed local writes for For you preferences are silent. Details in `round-1/review-ux.md`.

## Round 2

VERDICT: CHANGES

Round-1 findings are fixed. New gap: reminder read-state and For-you suggestion save actions ignore local persistence failures, so state can appear saved for the visit and return after restart without warning. Details in `round-2/review-ux.md`.

## Round 3

VERDICT: CHANGES

Round-2 read-state and For-you suggestion save persistence failures remain unfixed. Reminder metadata persistence failure also leaves a scheduled notification active without a persisted ID, while UI says it is scheduled. Details in `round-3/review-ux.md`.

## Round 4

VERDICT: CHANGES — prior reminder persistence, read-state, and For-you bookmark failures now restore or explain state. One new edge remains: native cancellation failure after metadata persistence failure leaves a possible orphan reminder and lets the user schedule another, risking a duplicate. Details in `round-4/review-ux.md`.

## Round 5

VERDICT: CHANGES — unresolved native reminder ID survives only in screen component state after both metadata write and native cancel fail. It can be lost on route unmount/app restart while the notification remains scheduled, permitting an orphan or duplicate. Required restart recovery/reconciliation test. Finding: `factory/jobs/009-events-notifications-profile-demo-auth/round-5/review-ux.md`.

## Round 6

VERDICT: CHANGES
REPEAT: no

- Stored reminder records are not reconciled against the OS schedule. If OS cancellation succeeds but both metadata writes fail, restart leaves a stale reminder shown as active in Events and Notifications. Reconcile state and expose an honest status/action; test restart after this failure path. See `round-6/review-ux.md`.
