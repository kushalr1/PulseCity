# 011-events-profile-all-categories — Events, Profile and All categories

Stage · needs-human · Size M · Stack react-native · Skills none · Risk none · Decision ESCALATE

## What was built

- Restyled Events and guest Profile to approved light layouts; retained event filters, save/reminder flows, profile actions and demo labels.
- Added Home All categories route, grouped data-driven category grid and Explore handoff.
- Added standalone Clubs category and exact Low Tide demo place record with supplied aliases and metadata.
- Fixed six pre-existing reminder test failures through test isolation and mock corrections; no production reminder behavior changed.

## Verdicts

| Round | security | ux | ui | code | tests |
|---|---|---|---|---|---|
| 2 | N/A | N/A | N/A | PASS | PASS |

## Tests

12 total — 9 PASS · 0 FAIL · 0 BLOCKED · 3 MANUAL

| ID | Perspective | Status | Evidence / note |
|---|---|---|---|
| TC-01 | Visual | MANUAL | No valid Events capture; CUA window/capture failed. See Manual steps. |
| TC-02 | Filter | PASS | Events filters test covers category selection and Past state; full suite 32/32 suites, 186/186 tests. |
| TC-03 | Save/reminder | PASS | Save/reminder tests pass; six isolated reminder tests pass. TC-16 and TC-19 pass in full run. |
| TC-04 | Visual | MANUAL | No valid Profile capture; CUA window/capture failed. See Manual steps. |
| TC-05 | Profile behavior | PASS | Guest profile/sign-in assertions pass; Profile handlers and appearance actions wired in screen and route. |
| TC-06 | Navigation | PASS | Home All callback test and All categories callback test pass; route pushes `/all-categories`, back calls router.back. |
| TC-07 | Content/data | PASS | All categories test asserts groups, Clubs, computed demo count, no obsolete provider footer and single Low Tide record. |
| TC-08 | Handoff | PASS | Category callback asserts `club`; All categories route pushes `/explore` with category param; Explore route tests pass. |
| TC-09 | Visual/responsive | MANUAL | No valid iPhone recording/visual comparison; Android bundle not run in this round. See Manual steps. |
| TC-10 | Regression/data honesty | PASS | `npm test -- --runInBand`: 32 suites passed, 186 tests passed. |
| TC-11 | Search/data | PASS | All six supplied aliases resolve only `low-tide`; exact one-record count asserted. |
| TC-12 | References | PASS | Acoustic event and `laptop-band` include `low-tide`; Surprise remains data-driven; no separate Tonight? hook exists in inspected RN files. |

## Manual steps

- Start Metro with `npx expo start`; open Expo Go on booted iPhone 16e.
- Record Home All → All categories → Clubs → Explore with Low Tide, Explore Clubs, Events, and Profile into `qa-recordings/` using `xcrun simctl io booted recordVideo`.
- Compare each screen to approved v2.3 stills and list remaining differences.

## Pending user steps

- Simulator control was blocked in this round: CUA lost the iPhone window and screenshot calls timed out; the All control was obscured by the floating QA gear. No valid job 011 videos exist. Re-run manual captures and compare before claiming visual acceptance.
- Do not use `npx expo run:ios`. TC-16 and TC-19 pass in the final suite; historic failures are documented in Task 9 reports.

## Changed files

Round 2 incremental delta (prior job 011 changes and unrelated dirty files are outside this list):
- `src/app/(tabs)/_layout.tsx`
- `src/app/(tabs)/index.tsx`
- `src/app/(tabs)/all-categories.tsx`
- `src/features/places/presentation/all-categories-screen.tsx`
- `tests/features/events-reminder-orphan.behavior.test.tsx`
- `tests/features/events-reminder-reconcile.behavior.test.tsx`
- `tests/features/events-reminder-stale.behavior.test.tsx`
- `tests/features/events-reminder-retry.behavior.test.tsx`
- `tests/features/events-reminder-tc17.behavior.test.tsx`
- `tests/features/events-reminder-rapid.behavior.test.tsx`
- `tests/features/events-notifications-profile.behavior.test.tsx`
- `tests/features/home-screen.behavior.test.tsx`
- `tests/home-content.behavior.test.tsx`

## Suggested commit message

`Restyle Events Profile and category browsing`

## Open items

- Factory approver escalated because required simulator recordings and visual comparisons are missing.
- No commit, push, reset or clean was performed.
