VERDICT: PASS
TOTALS: total=9 pass=3 fail=0 blocked=0 manual=6
REPEAT: no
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
| Sec | Security/Data | PASS | N/A | No data, auth or storage touched |
## Findings
- TC-4/TC-5 resolved since r1 (new Jest test). Root cause of the push jank remains unconfirmed until TC-1/2 are recorded.
## Manual steps
Setup: iPhone 16e booted, Expo Go on Metro :8081; `mkdir -p qa-recordings` in the repo root.
1. TC-1: `xcrun simctl io booted recordVideo qa-recordings/05-place-detail-push-fixed.mp4`. Home, tap pick row "Open <place>". Expect ~150-200 ms right-edge slide, >=3 intermediate frames, Home not jumping. Ctrl-C.
2. TC-2: tap a Nearby row. Expect same slide.
3. TC-3: back button, push again, swipe back from left edge. Expect slide out right; Home scroll, mood, panel state unchanged.
4. TC-6: rapid double-tap a pick row. Expect one animated detail; one back returns Home.
5. TC-7: Explore -> detail, Home -> City World open/close, Home -> Saved all animate as before.
6. TC-9: Settings -> Accessibility -> Motion -> Reduce Motion on; tap a pick row. Expect system push behaviour, static scene.
