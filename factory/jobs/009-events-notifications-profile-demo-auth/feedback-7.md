# Feedback 7 — serialized reminder recovery

Owner decision (2026-11-27): Rework Task 9 using this reminder architecture.

1. Move recovery into `event-reminders.ts`. Run once after saved app state loads and when the app returns to foreground; do not run on every state change.
2. Treat iOS scheduled notifications as source of truth. Match requests by stable event ID stored in notification data. Active means present in iOS. On recovery, cancel requests for unsaved events and all but one request for each saved event. Saved reminder metadata is a cache.
3. Serialize schedule, cancel, recovery, and expired-event cleanup in one queue. Acquire a per-event lock before asynchronous work. Each queued action reads latest state when it runs and never writes a stale snapshot. Move expired-event cleanup into this queue.
4. Always mark recovery finished, even if a pass is stale, fails, or throws. The screen shows the latest pass result.
5. Reset fake OS schedules, storage, and queue in `beforeEach`. Await queue completion; do not use fixed delays. Run four focused recovery cases, the whole notification behavior test file in any order, then `npx expo export`.

Keep scope local/demo only. No backend, real auth, JWT, credential storage, or server push. Preserve all existing dirty work.
