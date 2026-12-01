VERDICT: CHANGES
REPEAT: no
## Findings
- [build] `src/features/events/presentation/notifications-screen.tsx:33-35` — opening Notifications clears unread state for every reminder before the user opens an item, so unread dots and the Home bell indicator disappear instead of remaining visible per design; mark only the selected reminder read when its row is opened.

Visual review note: source uses shared `AppScreen`, `AppText`, bundled fonts, compatibility colors, token accent color, wrapping filter chips, and 44 pt controls. iPhone visual fit remains unverified; TC-20 is correctly pending manual review.
