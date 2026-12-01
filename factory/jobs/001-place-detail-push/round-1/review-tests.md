VERDICT: CHANGES
TOTALS: total=9 pass=2 fail=0 blocked=1 manual=6
REPEAT: no
| ID | Perspective | Status | Method used | Evidence / note |
|----|-------------|--------|-------------|-----------------|
| TC-1 | Functional | MANUAL | none (no tap tool) | Simulator booted but cannot tap; steps below |
| TC-2 | Functional | MANUAL | none | Steps below |
| TC-3 | Functional | MANUAL | none | Steps below |
| TC-4 | Unit | BLOCKED | code trace only | city-scene.tsx:171-176 cancels and returns on blur; no Jest asserts it (build.md: mock limit) |
| TC-5 | Unit | PASS | code trace | city-scene.tsx:217 effect deps include focused, so it reruns on focus; no Jest test |
| TC-6 | Edge | MANUAL | none | Steps below |
| TC-7 | Regression | MANUAL | none | Steps below |
| TC-8 | Regression | PASS | npm test, tsc, lint | 19 suites/118 tests pass; tsc exit 0; lint clean |
| TC-9 | Accessibility | MANUAL | none | Steps below; code: reduceMotion keeps snap-to-0 (city-scene.tsx:178) |
| Sec | Security/Data | PASS | N/A | No data, auth or storage touched |
## Findings
- [build] TC-4 — no automated test proves "cancelled, not reset to 0"; only a trace. Expected a Jest assertion, actual none. Builder cited Reanimated mock limits. Needs a test or an accepted manual check.
- Root cause is unconfirmed (build.md Risk): the HomeScreen re-render on useIsFocused remains, so TC-1/2 may still fail.
- TC-5 is PASS by trace only (the code path is clear but not executed).
## Manual steps
Setup: iPhone 16e is booted, Expo Go running on Metro :8081. From /Users/kushalsharma/Desktop/PulseCity run `mkdir -p qa-recordings`.
1. TC-1: `xcrun simctl io booted recordVideo qa-recordings/05-place-detail-push-fixed.mp4`. Open Home, tap a pick row "Open <place>". Expect a right-edge slide of about 150-200 ms with at least 3 intermediate frames, and Home not jumping beneath it. Stop with Ctrl-C.
2. TC-2: same recording; tap a Nearby row. Expect the same slide.
3. TC-3: from detail tap back, then push again and swipe back from the left edge. Expect a slide out to the right, with Home scroll, mood and panel state unchanged.
4. TC-6: rapid double-tap a pick row. Expect one detail screen, animated, and one back returns to Home.
5. TC-7: Explore -> place detail, Home -> City World open/close, Home -> Saved. All animate as before.
6. TC-9: Settings -> Accessibility -> Motion -> Reduce Motion on; tap a pick row. Expect the system push behaviour and a static scene.
