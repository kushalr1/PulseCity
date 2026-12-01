# Build — Task 8: Map and camera behavior

## Changed

- Replaced the Map placeholder with `MapDiscoveryScreen`: `react-native-maps`, OSM `UrlTile`, visible contributor attribution, map search/category chips, Gurugram place markers, selection sheet, and honest no-coordinate Hospitals state.
- Added post-pan “Search this area”. A ref tracks the drag while it is active; React state changes only after the gesture ends. Category selection never animates or recenters the map.
- Stored the last completed camera region in a module-level camera state so retained or remounted Map tabs restore the user's viewport.
- Added real-landmark directions handoff using the place name plus Gurugram. Fictional records show the no-real-address message and have no Directions action. Verified hospitals remain absent because they have no coordinates.
- City World now sends the selected district ID when opening Map. Area targets use zoom 14; landmarks use zoom 16.
- Added `radiusFitZoom`: zoom 16 at a 1 km radius, minus one level per radius doubling, rounded and clamped to 10–16. Non-positive/non-finite radius returns 16.

## Changed files for Task 8

- `src/app/(tabs)/map.tsx` — replaced the placeholder route.
- `src/features/map/application/map-zoom.ts` — added deterministic zoom helpers.
- `src/features/map/application/map-camera-state.ts` — added in-memory camera region retention.
- `src/features/map/presentation/map-discovery-screen.tsx` — added the Map screen.
- `src/features/city-world/presentation/city-world-screen.tsx` — changed only the existing `openMap` handler to pass the selected district ID. This file was already part of the dirty tree from earlier work; Task 8 touched it too. Other edits in this file are pre-existing and were left intact.
- `tests/features/map-zoom.behavior.test.tsx` — added zoom rule tests.
- `docs/TASKS.md` — owner-authored update recording iPhone-only acceptance evidence, remaining iPhone checks, and Android deferral.
- `docs/DESIGN.md` — owner-authored update recording iPhone-only acceptance evidence, remaining iPhone checks, and Android deferral.
- `factory/jobs/008-map-and-camera-behavior/build.md` — recorded this build report.

No other pre-existing dirty paths were edited by this Task 8 build.

## Checks

- Zoom tests: confirmed RED before helper existed; then 5 tests passed.
- `npm test` — 22 suites, 139 tests passed.
- `npx tsc --noEmit` — passed.
- `npm run lint` — passed.
- Device cases TC-9–TC-18 are recorded as PASS in `factory/jobs/008-map-and-camera-behavior/round-2/review-tests.md`, backed by the owner’s iPhone clips, owner manual confirmation, and source/tests where noted.

## Device acceptance and limits

- **Owner iPhone evidence:** category selection, pinch zoom, tab-return camera persistence, OSM tiles/attribution, post-pan “Search this area”, and fictional listing no-address behavior passed via the supplied clips. Sheet gesture behavior and directions for Sector 29 Market and Leisure Valley Park are owner-confirmed. Hospital pin exclusion and zoom rules are supported by source and automated tests.
- **Limits:** exact rendered zoom appearance was not measured in the clips. Only Sector 29 Market and Leisure Valley Park directions were owner-confirmed; other landmark queries were not exercised. Do not generalize that directions check to every landmark.
- **Android verification is deferred** to Android follow-ups; no Android result is claimed.
- No simulator recording or screenshot was captured during this build.

## Acceptance documentation updates

- `docs/TASKS.md` records Task 8 as implemented with owner-reviewed iPhone evidence, remaining iPhone limits, and Android verification deferred.
- `docs/DESIGN.md` records the same owner-reviewed iPhone evidence and limits, with Android review deferred.
- These documentation updates came from the owner’s device review and are owner-authored; implementation file attribution above is unchanged.
