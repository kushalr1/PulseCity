VERDICT: PASS
TOTALS: total=12 pass=9 fail=0 blocked=0 manual=3
REPEAT: no
| ID | Perspective | Status | Method used | Evidence / note |
|---|---|---|---|---|
| TC-01 | Visual | MANUAL | iPhone 16e comparison | No valid Events capture; CUA window/capture failed. See Manual steps. |
| TC-02 | Filter | PASS | Jest | Events filters test covers category selection and Past state; full suite 32/32 suites, 186/186 tests. |
| TC-03 | Save/reminder | PASS | Jest | Save/reminder tests pass; six isolated reminder tests pass. TC-16 and TC-19 pass in full run. |
| TC-04 | Visual | MANUAL | iPhone 16e comparison | No valid Profile capture; CUA window/capture failed. See Manual steps. |
| TC-05 | Profile behavior | PASS | Jest + code trace | Guest profile/sign-in assertions pass; Profile handlers and appearance actions wired in screen and route. |
| TC-06 | Navigation | PASS | Jest + code trace | Home All callback test and All categories callback test pass; route pushes `/all-categories`, back calls router.back. |
| TC-07 | Content/data | PASS | Jest | All categories test asserts groups, Clubs, computed demo count, no obsolete provider footer and single Low Tide record. |
| TC-08 | Handoff | PASS | Jest + code trace | Category callback asserts `club`; All categories route pushes `/explore` with category param; Explore route tests pass. |
| TC-09 | Visual/responsive | MANUAL | iPhone 16e + Android build | No valid iPhone recording/visual comparison; Android bundle not run in this round. See Manual steps. |
| TC-10 | Regression/data honesty | PASS | Jest | `npm test -- --runInBand`: 32 suites passed, 186 tests passed. |
| TC-11 | Search/data | PASS | Jest | All six supplied aliases resolve only `low-tide`; exact one-record count asserted. |
| TC-12 | References | PASS | Jest + code trace | Acoustic event and `laptop-band` include `low-tide`; Surprise remains data-driven; no separate Tonight? hook exists in inspected RN files. |

## Findings
- No failing automated cases. TC-16 and TC-19 pass in the current full suite; job 009 round 8 documents earlier order-dependent failures, and job 010 records these as pre-existing Task 9 failures. They are not unresolved in this run.

## Manual steps
1. Start Metro with `npx expo start`; open the project in Expo Go on the booted iPhone 16e. Do not use `npx expo run:ios`.
2. Record Home “All” → All categories (including every group and “Clubs · 1 in demo”) → tap Clubs → Explore filtered to Clubs with Low Tide listed. Use `xcrun simctl io booted recordVideo qa-recordings/task-011-all-categories-r2.mp4`.
3. Record Explore Clubs with Low Tide listed using `xcrun simctl io booted recordVideo qa-recordings/task-011-explore-clubs-r2.mp4`.
4. Record Events using `xcrun simctl io booted recordVideo qa-recordings/task-011-events-r2.mp4`.
5. Record Profile using `xcrun simctl io booted recordVideo qa-recordings/task-011-profile-r2.mp4`.
6. Compare each capture with the approved v2.3 stills and note remaining visual differences. Current round has no valid captures, so visual differences remain unverified.
