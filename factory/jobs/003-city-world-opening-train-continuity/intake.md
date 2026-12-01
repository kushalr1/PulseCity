# Intake — City World opening/train continuity

- **Target:** Home-to-City-World open transition; primarily `src/features/home/presentation/home-screen.tsx`, `src/features/city-world/presentation/city-world-screen.tsx`, root route options, scene animation/preload, and focused tests/docs as needed.
- **Expected:** City World slides up from Home while the moving train/scene motion visibly continues through the transition as in the approved v2.3 recording. No dark/blank handoff frame. Keep the approved slide-down close and Home scroll position. Do not regress mood transitions.
- **Checks:** `npm test`; `npx tsc --noEmit`; `npm run lint`; capture and inspect a simulator recording with `xcrun simctl io booted recordVideo` on iPhone 16e simulator (UDID `09AE1D69-2F61-48F0-8785-B7077E793360`).
- **Off-limits:** Preserve existing dirty Claude work. Do not reset, clean, commit, push, stash, checkout, or change branches. Keep scope to City World opening continuity; do not expand into Surprise Me, map, or general mood-retarget work.
- **Reference:** Approved City World opening requires the preview train to be in motion during the opening transition. Current code removed the old transition overlay/provider and relies on a native full-screen modal with a separately preloaded full scene; continuity must be checked against the supplied approved recording/specs.
