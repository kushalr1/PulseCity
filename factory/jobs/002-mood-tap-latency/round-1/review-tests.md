VERDICT: PASS
TOTALS: total=10 pass=8 fail=0 blocked=0 manual=2
REPEAT: no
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
## Findings
- TC-3 failed once on the first harness run (jest -t "four permanent slots"), then passed 5 consecutive reruns and in the full npm test; not reproduced, cause unknown (possible timing flake). Watch it.
- TC-7/TC-8 have no direct automated assertion for light-vs-base progress equality or the winter theme switch after a mood change; proven by code trace only. (Home "Appearance switches" test only checks the saved theme.)
## Manual steps
1. Build prod bundle (`--no-dev --minify`) in Expo Go on the iPhone 16e simulator; `xcrun simctl io booted recordVideo` at 60 fps to qa-recordings/06-mood-tap-latency-prod.mp4.
2. On Home, with chill selected, tap the social chip; expect first changed frame <= 2 frames after release (TC-1). Repeat on dev build; report both numbers.
3. TC-10: in the prod build tap chill->social, then nature mid-fade (~400 ms), then three rapid taps; expect no flash or jump, final mood = last tapped.
Harness: factory/jobs/002-mood-tap-latency/test-scratch/run_all.sh (output in run_all.out).
