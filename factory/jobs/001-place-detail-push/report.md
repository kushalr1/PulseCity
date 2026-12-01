# 001-place-detail-push — Fix place-detail push animation
Stage done · Size S · Stack react-native · Skills none · Risk none · Decision APPROVE
## What was built
- home-screen.tsx: useIsFocused replaced by useFocusEffect; scene pause deferred 450 ms after blur, so no Home re-render at push start.
- city-scene.tsx / winter-city-scene.tsx: blur cancels animations without snapping camera/clock/train to 0; winter resume duration scaled by distance left.
- New test tests/features/scene-focus-pause.behavior.test.tsx; expo-router mocks gained useFocusEffect.
- Recording: qa-recordings/05-place-detail-push-fixed.mp4 — Nearby push slides from right, frames 118–129 @60fps (~200 ms); back ~130 ms.
## Verdicts
| Round | security | ux | ui | code | tests |
|---|---|---|---|---|---|
| 1 | N/A | N/A | N/A | CHANGES | CHANGES |
| 2 | N/A | N/A | N/A | PASS | PASS |
## Tests
9 total — 3 PASS · 0 FAIL · 0 BLOCKED · 6 MANUAL (TC-2 Nearby push + back since recorded by orchestrator)
| ID | Perspective | Status | Method used | Evidence / note |
|----|-------------|--------|-------------|-----------------|
| TC-1 | Functional | MANUAL | none (no tap/recording tool) | Steps below |
| TC-2 | Functional | MANUAL | none | Steps below |
| TC-3 | Functional | MANUAL | none | Steps below |
| TC-4 | Unit | PASS | Jest scene-focus-pause.behavior.test.tsx | Winter + city scene: blur calls cancelAnimation, value stays 42 (not 0) |
| TC-5 | Unit | PASS | same Jest file | Refocus: camera value becomes repeating animation again (both scenes) |
| TC-6 | Edge | MANUAL | none | Steps below |
| TC-7 | Regression | MANUAL | none | Steps below |
| TC-8 | Regression | PASS | npm test, tsc, lint | 20 suites/120 tests pass; tsc exit 0; lint clean |
| TC-9 | Accessibility | MANUAL | none | Steps below |
## Manual steps
See round-2/review-tests.md. Still owed: pick-row push (TC-1), swipe-back (TC-3), double-tap (TC-6), Explore/City World/Saved transitions (TC-7), Reduce Motion (TC-9).
## Pending user steps
none (builder/tester lacked simulator tap tooling; orchestrator recorded TC-2)
## Changed files
src/features/home/presentation/home-screen.tsx, city-scene.tsx, winter-city-scene.tsx; tests/features/scene-focus-pause.behavior.test.tsx (new), tests/features/home-screen.behavior.test.tsx, tests/navigation/saved-flow.behavior.test.tsx. (Mixed with earlier uncommitted mood-transition work in the same files.)
## Suggested commit message
Fix Home → Place Details push: defer scene pause on blur so the native slide runs
## Open items
Unrecorded manual cases above. Push starts ~40% in on its first frame then eases (native iOS curve with a dropped first frame in Expo Go).
Logs: jobs/001-place-detail-push/logs/ · timeline: jobs/001-place-detail-push/timeline.md
