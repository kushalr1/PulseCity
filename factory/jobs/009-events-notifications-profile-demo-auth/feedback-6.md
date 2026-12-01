# Feedback 6 — durable reminder recovery

Owner decision (2026-11-27): Fix the repeated reminder recovery issue in Task 9.

If persisting reminder metadata fails and native cancellation also fails, the scheduled OS notification must remain discoverable after the Events screen unmounts and after an app restart. Add a durable recovery path or reconcile scheduled local notifications by stable event ID. Keep the orphan ID actionable for retry-cancel and block duplicate reminders until resolved. Also keep unsave, stored reminder metadata, and native schedule state consistent on failure.

Add regression coverage for both failures, including leaving/reopening the screen or app restart. Keep the feature local/demo-only; no backend, real auth, or server push.
