# Build — 010-explore-light-theme — round 3

## Changed files

- `src/features/places/presentation/explore-screen.tsx` — replace legacy dark Explore layout with approved light header, area picker, search, icon categories, popular queries, collections, result list and demo badge; preserve current route/search behaviors and add curated collection results with a return action.
- `src/features/places/presentation/place-card.tsx` — add opt-in Explore horizontal card style with supported category/area, approximate distance, existing highlight and save action; default style remains unchanged.
- `src/features/places/presentation/hospital-result-card.tsx` — add opt-in light hospital card styling; preserve verified fields and directions behavior.
- `src/components/layout/app-screen.tsx` — add optional screen-level background color; existing default unchanged.
- `src/components/ui/category-chip.tsx` — add optional icon and outlined/selected light treatment.
- `src/components/ui/save-button.tsx` — add opt-in light appearance; existing default unchanged.
- `src/app/(tabs)/explore.tsx` — wire Map and Surprise Me controls to existing routes; carry active query to Map.
- `tests/features/explore-category-handoff.behavior.test.tsx` — cover approved default, header actions/query carry, popular-search/clear flow, curated collection membership, collection filters and return action; make async RNTL render awaited.
- `tests/navigation/saved-flow.behavior.test.tsx` — search before save, matching new prototype default state where listings appear after a query.
- `src/features/city-world/application/city-world-logic.ts` — resolve map target by selected district, Surprise destination, then current selected area.
- `src/features/city-world/presentation/city-world-screen.tsx` — Real map uses the resolved fallback area instead of no-op when no district is selected.
- `tests/features/city-world.behavior.test.tsx` — cover map target fallback priority.

The saved-flow test file was already dirty before this job; only Explore-specific test update above was added. Existing Task 9 changes remain untouched.

## What was done

Explore now matches approved light prototype for its default and results states. Cards show existing illustrations, category/area, calculated approximate distance only when coordinates exist, existing highlight text when present, and working bookmarks. Hospital cards remain list-only and show verified labels without distance. Area selection, “Use my location”, Surprise Me, Map, event search handoff, and query focus behavior use existing flows.

Explore collection cards now open results scoped to their existing `placeIds`. Search and category filters narrow that scoped list. “Back to Explore” clears collection, search and category state. Collection results exclude hospitals and matching events because they do not belong to collection `placeIds`.

## Round 3 responses

- Feedback 3 — fixed: Real map opens the selected district; with no district, it uses the completed Surprise destination, then the selected current area.
- Round 2 collection behavior — retained unchanged.

## Per criterion

- AC-1: done — approved light header, location, actions, white search, category icons, popular chips and illustrated Collections in `src/features/places/presentation/explore-screen.tsx`.
- AC-2: done — results-only state, teal focused outline, illustrated white horizontal cards, supported distance and highlights in `src/features/places/presentation/explore-screen.tsx` and `src/features/places/presentation/place-card.tsx`.
- AC-3: done — search, clear, category reset, popular query, route focus and query handoff remain in Explore; Map receives current query from `src/app/(tabs)/explore.tsx`.
- AC-4: done — existing place, Events, Map, area picker and Surprise Me flows wired or preserved in `src/features/places/presentation/explore-screen.tsx` and `src/app/(tabs)/explore.tsx`.
- AC-5: done — save action uses shared provider; hospitals keep verified area/address and no distance in `src/features/places/presentation/place-card.tsx` and `src/features/places/presentation/hospital-result-card.tsx`.
- AC-6: done — no unsupported price, rating, hours, address, availability or travel-time fields added.
- AC-7: done — new light variants are opt-in; saved card default and other `AppScreen` backgrounds are unchanged.
- AC-8: partial — focused Explore/saved tests, typecheck, lint, export, and iPhone recordings are complete. Full suite has seven failures in existing Task 9 reminder tests.
- AC-9: done — collection selection filters to existing `placeIds`; result cards keep save and detail behavior in `src/features/places/presentation/explore-screen.tsx`.
- AC-10: done — query/category filters intersect with collection IDs; “Back to Explore” clears collection scope and filters in `src/features/places/presentation/explore-screen.tsx`.
- AC-11: done — City World map handoff resolves selected district → Surprise destination → current selected area in `src/features/city-world/application/city-world-logic.ts` and `src/features/city-world/presentation/city-world-screen.tsx`.

## Build & tests run

- `npm test -- --runTestsByPath tests/features/explore-category-handoff.behavior.test.tsx -t 'opening a collection shows only its curated places' --silent` → RED before code: expected collection button missing.
- `npm test -- --runTestsByPath tests/features/explore-category-handoff.behavior.test.tsx -t 'collection' --silent` → PASS: 3 collection tests.
- `npm test -- --runTestsByPath tests/features/explore-category-handoff.behavior.test.tsx tests/navigation/saved-flow.behavior.test.tsx --silent` → PASS: 12/12 tests.
- `npm test -- --runTestsByPath tests/features/city-world.behavior.test.tsx -t 'Real map uses selected district' --silent` → RED before implementation: missing `resolveRealMapArea`; PASS after implementation.
- `npm test` → FAIL: 174/181 tests pass; seven failures remain in `tests/features/events-notifications-profile.behavior.test.tsx` reminder controls/recovery, the already-escalated Task 9 area.
- `npx tsc --noEmit` → PASS.
- `npm run lint` → PASS.
- `npx expo export` → PASS: Android, iOS and web bundles.
- `xcrun simctl list devices booted` → iPhone 16e `09AE1D69-2F61-48F0-8785-B7077E793360` booted.
- `qa-recordings/task-010-explore-default.mp4` → recorded on iPhone 16e simulator.
- `qa-recordings/task-010-explore-results.mp4` → recorded on iPhone 16e simulator.

## Pending user steps

No blocked commands or pending user steps.

## Notes for reviewers

The full-suite failures align with the prior Task 9 report and do not involve Explore. The export and all 24 other test suites pass. Simulator recordings show a blue floating gear overlay obscuring the Explore title; it appears simulator/system-level. This is the remaining difference from the stills. Collection interaction is covered by regression tests; recordings remain default/results captures per intake.

Additional reads beyond plan budget: existing Explore area picker/provider files and Map route/query handling, needed to preserve their current behaviors.

Round 3 did not change the Explore collection implementation. City World map continues to use the existing Map route and `area` parameter; selected current area name is accepted by the Map screen’s existing area resolution.
