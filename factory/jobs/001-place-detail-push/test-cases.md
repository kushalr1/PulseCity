# Test cases — Fix place-detail push animation

| ID | Perspective | Criterion | Case | Expected | Method |
|----|-------------|-----------|------|----------|--------|
| TC-1 | Functional | AC-1 | Bug repro: Home → tap pick row "Open <place>" | Detail slides in from right over ~150–200 ms, ≥3 intermediate frames | Manual recording 05-place-detail-push-fixed.mp4 |
| TC-2 | Functional | AC-2 | Home → tap a Nearby row | Same slide as TC-1 | Manual recording |
| TC-3 | Functional | AC-3 | Detail → back button, then swipe-back gesture | Slides out right; Home scroll, mood, panel state unchanged | Manual recording |
| TC-4 | Unit | AC-4 | CityScene focused true→false | Animations cancelled; camera/clock not reset to 0 | Jest (city-scene / home-screen behaviour test) |
| TC-5 | Unit | AC-4 | CityScene focused false→true | Ambient animation restarts | Jest |
| TC-6 | Edge | AC-1 | Rapid double-tap on pick row | Single push, still animated | Manual |
| TC-7 | Regression | AC-5 | Explore → place detail; Home → City World open/close; Home → Saved | All still animate as before | Manual recording |
| TC-8 | Regression | AC-5 | `npm test`, `npx tsc --noEmit`, `npm run lint` | Pass (2 known node --test failures excepted) | Automated |
| TC-9 | Accessibility | AC-1 | Reduce Motion on, tap pick row | Push follows system behaviour; scene stays static | Manual |
| — | Security / Data | N/A | No data, auth or storage touched | — | N/A |

Total: 9 cases
