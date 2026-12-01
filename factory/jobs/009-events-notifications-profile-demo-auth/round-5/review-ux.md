VERDICT: CHANGES
REPEAT: yes
## Findings
- [build] `src/features/events/presentation/events-screen.tsx:26,54-56,167-168` — when reminder metadata cannot be saved and native cancellation also fails, the ID is kept only in component `useState`. Retry cancel works only while this screen instance remains alive. If the user leaves and the route unmounts or restarts the app before retrying, the ID is lost while the OS notification may remain scheduled; the event can then show “Remind me” and schedule a duplicate. Persist the unresolved ID through a recoverable fallback or reconcile OS scheduled notifications by `eventId` on app startup; retain the retry action and block duplicates until resolved. Add a leave/restart recovery test.
