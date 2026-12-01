# 008-map-and-camera-behavior — Task 8 Map and camera behavior

Stage · done · Size M · Stack react-native · Skills none · Risk none · Decision ACCEPT (owner)

## What was built

- Replaced the Map placeholder with an OSM tiled Gurugram map, visible attribution, search/category controls, place markers, and selected-place sheet.
- Added pan-triggered “Search this area”, camera retention, and radius-fit zoom helpers clamped to 10–16. Category changes do not issue camera movements.
- Added real-landmark directions handoff and kept fictional listings without directions. Hospitals remain list-only because they have no coordinates.
- Added zoom behavior tests. City World can open Map at its selected district.
- Current acceptance is iPhone-only; Android checks are deferred follow-ups.

## Verdicts

| Round | security | ux | ui | code | tests |
|---|---|---|---|---|---|
| 1 | N/A | N/A | N/A | PASS | CHANGES (device scope later clarified) |
| 2 | N/A | N/A | N/A | PASS | PASS |

## Tests

18 total — 18 PASS · 0 FAIL · 0 BLOCKED · 0 MANUAL

| ID | Perspective | Status | Evidence / note |
|---|---|---|---|
| TC-1 | Unit | PASS | Deterministic radius-fit rule covered by automated zoom tests. |
| TC-2 | Unit | PASS | Lower zoom clamp covered. |
| TC-3 | Unit | PASS | Upper zoom clamp covered. |
| TC-4 | Unit | PASS | Boundary values covered. |
| TC-5 | Unit | PASS | Radius monotonicity covered. |
| TC-6 | Unit | PASS | Landmark Open in Map helper returns 16. |
| TC-7 | Unit | PASS | Area Open in Map helper returns 14. |
| TC-8 | Unit | PASS | Helpers are deterministic and pure. |
| TC-9 | Platform | PASS | Owner iPhone video ~00:10 shows OSM tiles and visible attribution. |
| TC-10 | Functional | PASS | Owner iPhone video shows Search this area absent before pan and visible after; later frames show no visible snap-back. |
| TC-11 | Functional | PASS | Category video shows All/Pharmacy/Grocery/Cafés changes while map remains on the same area. |
| TC-12 | Gesture | PASS | Pinch video shows map scale changing during multi-touch. |
| TC-13 | Navigation | PASS | Video shows Map → Home → Map with prior viewport restored. |
| TC-14 | Gesture | PASS | Owner manually confirmed the map still responds to pan/pinch outside the place sheet. |
| TC-15 | Data integrity | PASS | Map filters Hospitals before marker rendering; all six hospital records lack coordinates. |
| TC-16 | Functional | PASS | Zoom mapping and route use are verified by source and automated tests; rendered zoom appearance was not numerically measured on-device. |
| TC-17 | Integration | PASS | Owner confirmed Apple Maps directions for Sector 29 Market and Leisure Valley Park. Other landmark queries were not individually exercised. |
| TC-18 | Data integrity | PASS | Owner iPhone video ~00:40 shows a fictional listing with “No real address · Directions unavailable.” |

Automated checks: `npm test` — 22 suites / 139 tests passed; `npx tsc --noEmit` passed; `npm run lint` passed.

## Manual steps

No remaining iPhone steps for the agreed Task 8 acceptance. Android verification is deferred. Exact rendered zoom appearance was not measured visually; the zoom values themselves are covered by automated tests.

## Pending user steps

None for current iPhone acceptance. Android verification remains a later follow-up; other landmark direction queries were not individually exercised.

## Changed files

- `src/app/(tabs)/map.tsx`
- `src/features/map/application/map-zoom.ts`
- `src/features/map/application/map-camera-state.ts`
- `src/features/map/presentation/map-discovery-screen.tsx`
- `src/features/city-world/presentation/city-world-screen.tsx` (Task 8 changed only `openMap` to pass district ID; this file was already dirty.)
- `tests/features/map-zoom.behavior.test.tsx`
- `docs/TASKS.md` (owner-authored iPhone-only acceptance update; Android deferred)
- `docs/DESIGN.md` (owner-authored iPhone-only acceptance update; Android deferred)
- `factory/jobs/008-map-and-camera-behavior/` planning, evidence and review artifacts

## Suggested commit message

`feat(map): add Gurugram discovery and camera behavior`

## Open items

- Reviewer minor: route `query` and `category` parameters initialize once. Synchronize later param updates when Explore-to-Map navigation is wired; no such action currently exists.
- Directions are owner-confirmed for Sector 29 Market and Leisure Valley Park; other landmark queries remain untested.
- Android verification is deferred and does not block this task.
- The Factory approver had escalated because the preserved dirty tree contains unrelated pre-existing paths. Owner accepted Task 8 with that limitation understood. No reset, clean, stash, commit, or push was performed.

Logs: `factory/jobs/008-map-and-camera-behavior/round-2/` · timeline: `factory/jobs/008-map-and-camera-behavior/timeline.md`
