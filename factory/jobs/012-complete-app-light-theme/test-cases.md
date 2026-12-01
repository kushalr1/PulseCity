# Test cases — 012-complete-app-light-theme

| ID | Perspective | Criterion | Case | Expected | Method |
|---|---|---|---|---|---|
| TC-01 | Visual | AC-1 | Inspect Home, Explore, All categories, Events, Profile and Saved | Light page surfaces and shared navigation; no legacy dark UI panels | iPhone 16e Expo Go recording + screenshot comparison |
| TC-02 | Visual | AC-2 | Open Low Tide Listening Room from Explore | Light detail page/content; illustration, demo notice and actions remain readable | iPhone 16e recording |
| TC-03 | Visual | AC-3 | Open an event detail page | Light content panel; supplied event art and existing metadata/actions retained | iPhone 16e recording |
| TC-04 | Visual | AC-4, AC-5 | Open City World/Surprise and inspect scene, controls and sheets | Original night artwork retained; controls/sheets use light surfaces and remain legible | iPhone 16e recording |
| TC-05 | Visual | AC-1, AC-7 | Inspect Map, Notifications, Sign-in and area/appearance sheets | Light content surfaces, readable contrast, safe-area layout and ≥44 pt controls | Simulator review; Android if available |
| TC-06 | Behavior | AC-6 | Run navigation, Explore filters/search, saved, reminder, map and demo-flow suites | Existing actions and labels still work | `npm test -- --runInBand --watchman=false` |
| TC-07 | Build | AC-7, AC-8 | Type-check, lint, export app | Commands pass; iOS/Android bundles build | `npx tsc --noEmit`, `npm run lint`, `npx expo export` |
| TC-08 | Regression | AC-5 | Compare illustration sources/assets before and after theme pass | No artwork recolored, replaced, or removed | Diff and visual review |

Total: 8 cases
