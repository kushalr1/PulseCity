Lane: express — approved visual restyle of one existing screen; no product/data contract changes
Stack: react-native
Skills: none
Size: M
Risk: none
Reviews: code, tests
Design: none
Platform: ok — iPhone 16e simulator is available; recording checks are manual

## Root cause

Explore still renders the dark legacy presentation in `src/features/places/presentation/explore-screen.tsx:52-83`; its `AppScreen` inherits dark background from `src/components/layout/app-screen.tsx:21`, and `PlaceCard`/`CategoryChip` use legacy theme colors and dimensions.

## Files to change

- `src/features/places/presentation/explore-screen.tsx` — replace legacy heading/banner/count presentation with approved Explore header, location, search, category, popular-search and collection layout; retain existing search and navigation logic.
- `src/features/home/domain/home-collections.ts` — read existing `placeIds` as the collection source; do not change collection records unless implementation proves mapping defect.
- `src/features/places/presentation/place-card.tsx` — add an Explore-compatible horizontal card layout with existing illustration and save behavior; keep other card callers visually unchanged.
- `src/components/ui/category-chip.tsx` — add or adapt outlined icon chip style while preserving existing callers and selected accessibility state.
- `src/components/layout/app-screen.tsx` — allow screen-specific background color so Explore can use light canvas without changing other screens.
- `src/constants/theme.ts` — expose needed approved token values only if existing compatibility aliases are insufficient; avoid global theme migration.
- Focused Explore behavior tests under `tests/features/` — cover approved interactions and non-regression.
- `qa-recordings/` — required iPhone 16e default/results recordings; gitignored QA evidence.

## Approach per criterion

- AC-1/2: Use existing Syne/Inter Tight, approved design tokens and static illustration mappings. Keep result screen state query-driven; hide default-only sections while results show. Keep 44 pt controls.
- AC-9/10: Store selected collection scope from tapped card; select places only by its existing `placeIds`, then intersect with active search/category filters. Show visible “Back to Explore” action; clear collection scope and return to default state on tap. Reuse place cards, save and detail actions.
- AC-3: Preserve `useLocalSearchParams`, focus scheduling, route-key synchronization and current ranking/category filters. Popular chips set their query; clear resets query. Keep `See all in Events` query handoff.
- AC-4: Reuse existing app routes and area-picker flow for header actions; do not add a new backend or location prompt.
- AC-5/6: Keep `usePlaces`, `PlaceIllustration`, `SaveButton`, hospital search/card and existing demo labels. Render only fields supported by data; preserve hospital restrictions.
- AC-7: Make background and card styles opt-in/Explore-specific. Run focused tests and full required commands.
- AC-8: Run required verification after implementation. Record Explore default and a populated results state on iPhone 16e; compare against supplied stills and report remaining differences. If a known Task 9 baseline still fails, report the exact unchanged failure separately.

## Testing approach

Run `npm test`, `npx tsc --noEmit`, and `npm run lint`. Add/use focused Explore interaction tests for query, category, clear, save, route handoff, collection membership/filtering and return-to-default behavior. On iPhone 16e simulator, record default Explore and results with `xcrun simctl io booted recordVideo`; inspect both recordings against the approved stills. Do not perform Android visual QA.
