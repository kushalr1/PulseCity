# 010-explore-light-theme — Explore collection and Surprise map fixes

Stage · needs-human · Size M · Stack react-native · Skills none · Risk none · Decision ESCALATE

## What was built

- Explore collection cards are tappable and show only their existing curated place IDs. Category filtering remains scoped to the selected collection, and Back to Explore restores the default screen.
- Surprise / City World “Real map” now resolves the selected district, Surprise destination, or selected current area before navigating to Map.
- Existing round 1 light-theme restyle, search, saving, filters and demo data remain intact.

## Verdicts

| Round | security | ux | ui | code | tests |
|---|---|---|---|---|---|
| 2 | N/A | N/A | N/A | PASS | CHANGES |
| 3 | N/A | N/A | N/A | PASS | CHANGES |

## Tests

13 total — 9 PASS · 1 FAIL · 0 BLOCKED · 3 MANUAL

Collection and map handoff regression cases pass. `npx tsc --noEmit`, `npm run lint`, and `npx expo export` pass. `npm test` fails: 174/181 pass; seven reminder tests in the already-escalated Task 9 suite fail.

## Manual steps

- Compare `qa-recordings/task-010-explore-default.mp4` and `qa-recordings/task-010-explore-results.mp4` with the approved stills on iPhone 16e. Simulator shows a floating blue gear overlay over the Explore title.

## Pending user steps

- Full-suite Task 9 reminder failures remain. They are unrelated to the collection/map changes but keep the required `npm test` gate red.
- Visual still comparison remains manual.

## Changed files

- `src/features/places/presentation/explore-screen.tsx`
- `src/features/city-world/presentation/city-world-screen.tsx`
- `tests/features/explore-category-handoff.behavior.test.tsx`
- `tests/features/city-world.behavior.test.tsx`

## Suggested commit message

`Fix Explore collections and Surprise map handoff`

## Open items

Approver decision: ESCALATE because the full test suite still fails and visual recording comparison is manual. No commit was created.
