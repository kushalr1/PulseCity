# 002-mood-tap-latency — Remove tap-to-fade delay on Home mood change
Stage done (accepted as is) · Size M · Stack react-native · Skills none · Risk none · Decision ESCALATE
## What was built
- city-world-mood-provider.tsx: beginMoodTransition starts the 800 ms easeInOutCubic fade via runOnUI inside the press handler; React state follows in startTransition. City World still uses the old deferred start.
- city-scene.tsx: 4 permanent slots per surface, mounted once; least-visible slot is re-pointed at the new mood on the UI thread; retarget freeze on the UI thread.
- scene-transition-opacity.ts: slot helpers; 3 test files updated/added (126 tests).
## Verdicts
| Round | security | ux | ui | code | tests |
|---|---|---|---|---|---|
| 1 | N/A | N/A | N/A | PASS | PASS |
## Tests
10 total — 8 PASS · 0 FAIL · 0 BLOCKED · 2 MANUAL (recorded by orchestrator, see below)
| ID | Perspective | Status | Method used | Evidence / note |
|---|---|---|---|---|
| TC-1 | Functional | MANUAL | orchestrator recording | See Manual steps; report prod and dev frame counts |
| TC-2 | Functional | PASS | Jest (city-world.behavior) | "Home chip selection starts the 800 ms fade on the UI thread inside the press" passes |
| TC-3 | Functional | PASS | Jest (home-screen.behavior) | "mood sweep keeps the same four permanent slots mounted" passes (see Findings: one flake) |
| TC-4 | Negative | PASS | Jest (home-screen.behavior) | "mood chip changes mood on release only" passes |
| TC-5 | Edge | PASS | Jest unit (scene-transition-opacity) | "three rapid retargets keep on-screen total continuous", "first frame after retarget" pass |
| TC-6 | Edge | PASS | Jest unit | "slot still showing a stale mood draws nothing until its source matches" passes |
| TC-7 | Functional | PASS | code trace | city-scene.tsx:130 lightProgress and :155 slot weight both use displayProgress(...progress,held) |
| TC-8 | Edge | PASS | Jest + trace | moodTransition reduced => duration 0 (test :48); provider.tsx:71 duration 0; city-scene.tsx:88-103 theme reset settles |
| TC-9 | Regression | PASS | Command | npm test 20 suites/126 tests pass; tsc clean; lint clean (no output errors) |
| TC-10 | Regression | MANUAL | orchestrator recording | See Manual steps |
## Measurements (orchestrator, 60 fps)
- Prod --no-dev --minify (qa-recordings/06-mood-tap-latency-prod.mp4): scene moves in the same frame as the chip change on taps 1–2; tap 3 +4 frames (67 ms).
- Dev (qa-recordings/07-mood-tap-latency-dev.mp4): scene moves on press-in frame; React commit ~133–233 ms later stalls the fade 5–9 frames.
- Retarget (qa-recordings/08-mood-retarget-dev.mp4): second tap at e≈0.9; monotonic, no flash; no true mid-fade or 3+ rapid-tap recording.
## Pending user steps
none
## Changed files
src/providers/city-world-mood-provider.tsx, src/features/home/presentation/city-scene.tsx, src/features/home/application/scene-transition-opacity.ts, 3 test files (see build.md).
## Suggested commit message
Start Home mood fade on the UI thread at tap with permanent layer slots
## Open items
ESCALATE: AC-1 (tap 3 +67 ms vs ≤33 ms) and AC-5 (no mid-fade / rapid 3-tap proof). Dev commit stall. 4 slots × 2 surfaces always mounted (no perf measure). Reviewer: possible 1-frame jump on rapid taps. Prod Metro still on :8082.
Logs: jobs/002-mood-tap-latency/logs/ · timeline: jobs/002-mood-tap-latency/timeline.md

## Round 2–3 update
- Round 2: dev QA hook (two magenta buttons top-left of Home hero; `EXPO_PUBLIC_QA_MOOD=1` enables in a --no-dev bundle), memo on CitySceneLayers, unrendered-slot guard.
- Round 3: one permanent slot per mood (6; 12 layer sets mounted at startup, startup/fps not measured) — fixes the rapid-tap snap.
- Reviews round 2 and 3: code PASS, tests PASS (131 tests).
- Recordings: 09 (r2 dev: rapid snap 46/255 in 1 frame), 10 (r3 dev: snap gone, 34-frame fade; 8–12 frame stalls), 11 (r3 prod: fade freezes 14 frames ≈233 ms after start, then 17/255 steps).
- Open: React commit of Home after a mood change blocks the UI thread ~230 ms even in prod; needs profiling. QA hook files stay in the diff (inert unless __DEV__ or EXPO_PUBLIC_QA_MOOD=1).
