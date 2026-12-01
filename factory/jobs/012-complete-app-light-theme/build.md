# Build — 012-complete-app-light-theme — round 3

## Changed files
- `src/shared/design-system/tokens.ts` — map legacy compatibility colors to the approved light palette.
- `src/constants/theme.ts` — make both system appearance maps resolve to light tokens.
- `src/shared/design-system/status-bar.ts` — provide focused route status-bar policy.
- `src/app/_layout.tsx` — use Expo Router's light theme and dark-content status-bar default.
- `src/app/(tabs)/index.tsx` — add a white status bar only while the Home tab is focused.
- `src/app/city-world.tsx` — add a white status bar only while City World is focused.
- `src/features/home/presentation/home-screen.tsx` — no longer owns a persistent status-bar override.
- `src/features/city-world/presentation/city-world-screen.tsx` — no longer owns a persistent status-bar override.
- `src/features/places/presentation/place-details-screen.tsx` — light content surfaces; preserve white controls and demo captions over hero art.
- `src/components/ui/save-button.tsx` — use a light legible default surface over imagery.
- `src/features/places/presentation/place-card.tsx` — preserve contrast for category labels over artwork.
- `src/features/map/application/map-appearance.ts` — define forced-light native map appearance and fallback canvas color.
- `src/features/map/presentation/map-discovery-screen.tsx` — request light map appearance, fallback canvas, and results pill.
- `tests/features/app-light-theme.behavior.test.tsx` — assert palette, focused Home/City World status, and Map light appearance.

## What was done
Legacy compatibility colors and Expo Router use the app-wide light palette. Root status-bar style defaults to dark content. The Home and City World route wrappers add white status icons only while each route is focused; inactive Home no longer overrides Explore or place details. Map explicitly uses native light appearance and a light canvas behind retained OSM tiles. Night scenes and illustration assets remain unchanged.

## Per criterion
- AC-1: done in code — legacy surfaces and router theme use light tokens: `src/shared/design-system/tokens.ts:73`, `src/app/_layout.tsx:69`.
- AC-2: done in code — place-detail content uses light shared colors; art and white hero overlays remain: `src/features/places/presentation/place-details-screen.tsx:62`.
- AC-3: done in code — event detail content already uses light design tokens in `src/features/events/presentation/events-screen.tsx`.
- AC-4: done in code — night artwork remains unchanged; focused City World uses white status icons: `src/app/city-world.tsx:7`.
- AC-5: done — illustration sources unchanged; image-overlaid labels remain white: `src/features/places/presentation/place-card.tsx:49`.
- AC-6: done — navigation, data, and behavior unchanged.
- AC-7: partial — typecheck/export pass; simulator visual/layout comparison pending.
- AC-8: partial — tests and builds pass; representative Expo Go screenshots/recordings pending orchestrator review.

## Round 3 responses
- Home dark hero had dark status icons because the root segment only identified the `(tabs)` parent, not the selected tab. Root now defaults to dark icons; only focused Home and City World wrappers mount a white status bar. Explore and all light pages inherit dark icons. Regression checks cover focused artwork route, unfocused artwork route, and focused light route.
- Round-2 Map light native appearance and fallback canvas are retained. OSM UrlTile, markers and interactions are unchanged.

## Build & tests run
- Focused light-theme regression → PASS, 1 suite / 4 tests.
- `npm test -- --runInBand --watchman=false` → PASS, 34 suites / 193 tests.
- `npx tsc --noEmit` → PASS.
- `npm run lint` → PASS.
- `npx expo export` → PASS; iOS, Android, and Web bundles generated.
- `npx expo run:ios` → not used.

## Pending user steps
- Orchestrator to reload Expo Go and verify Home (white status icons), Explore/place detail (dark icons), and Map light canvas; capture representative app routes and compare visuals.

## Notes for reviewers
- City World/Surprise night artwork and image-led hero artwork remain dark by design; page/content surfaces use the light palette.
- No data, behavior, dependency, or illustration asset changes.
