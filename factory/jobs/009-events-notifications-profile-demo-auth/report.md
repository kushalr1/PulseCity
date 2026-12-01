# 009-events-notifications-profile-demo-auth — Task 9 Events, Notifications, Profile, demo auth

Stage · needs-human · Size L · Stack react-native · Skills none · Risk auth · Decision RED (round 8)

## What was built

- Moved reminder recovery to the reminder service; it runs after successful hydration and on foreground return.
- Reconciles against iOS scheduled requests by notification event ID, removing unsaved and duplicate reminders and treating saved metadata as cache.
- Serialized reminder actions with a shared queue and synchronous per-event lock; added deterministic queue/storage/mock resets and TC-16–19 coverage.
- No real credentials, JWT, backend, or server sync added.

## Verdicts

| Round | security | ux | ui | code | tests |
|---|---|---|---|---|---|
| 1 | PASS | CHANGES | CHANGES | PASS | CHANGES |
| 2 | carried | CHANGES | PASS | CHANGES | PASS |
| 3 | carried | CHANGES | carried | CHANGES | CHANGES |
| 4 | carried | CHANGES | carried | PASS | PASS |
| 5 | carried | CHANGES | carried | PASS | PASS |
| 6 | carried | CHANGES | carried | CHANGES | CHANGES |
| 7 | not run | not run | not run | not run | not run |
| 8 | carried | not run | carried | not run | not run |

## Tests

28 cases total. Latest focused cases TC-16–19: 4 PASS. Full behavior file: 16 PASS, 7 FAIL. Randomized seed 742: 2 PASS, 21 FAIL. TypeScript, lint, diff check, and `npx expo export` pass. The build is not accepted: tests show ordering/mock and fixture failures, and expired-event cleanup remains incomplete.

## Manual steps

1. TC-13: On iPhone, deny notification permission after choosing a reminder; confirm explanation and continued browsing/saving.
2. TC-20: Visually review Events, Profile, Notifications, demo sign-in, and empty/error states on iPhone 16e.
3. TC-26: On iPhone, grant notification permission and confirm local reminder delivery.

## Pending user steps

The three iPhone checks above remain unverified.

## Changed files

See `build.md` for the worktree inventory. Round 8 reminder changes include `src/features/events/application/event-reminders.ts`, `src/features/events/presentation/events-screen.tsx`, `src/providers/app-bootstrap-provider.tsx`, and `tests/features/events-notifications-profile.behavior.test.tsx`. Prior dirty paths are preserved.

## Suggested commit message

`fix(events): reconcile reminders through a serialized queue`

## Open items

The round 8 builder returned RED. Focused recovery tests pass, but ordinary and randomized full-file runs fail; expired-event cleanup is not fully implemented. The Factory gate is paused for owner direction.

Logs: `jobs/009-events-notifications-profile-demo-auth/logs/` · timeline: `jobs/009-events-notifications-profile-demo-auth/timeline.md`
