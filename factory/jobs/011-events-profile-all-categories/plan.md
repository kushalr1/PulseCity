Lane: express — approved visual restyle and one missing categories route using existing data and navigation
Stack: react-native
Skills: none
Size: M
Risk: none
Reviews: code, tests
Design: none
Platform: ok — iPhone 16e simulator available; Android checks are automated/cross-platform source review

## Root cause

- Events and Profile still use earlier screen structure and styling: `src/features/events/presentation/events-screen.tsx:179-186` and `src/features/profile/presentation/profile-screen.tsx:28-47`.
- The Home All button calls `onExplorePress('')` (`src/features/home/presentation/home-screen.tsx:84,568-573`); the Home route sends it to `/explore` (`src/app/(tabs)/index.tsx:8`). There is no All categories route/screen in `src/app/` or `src/features/`.
- Clubs is absent from the supported `PlaceCategory`/place records today; adding only a visual tile would produce a false count and no useful destination. User supplied the exact record and alias contract in `feedback-1.md`/`intake.md`.

## Files to change

- `src/features/events/presentation/events-screen.tsx` — apply approved hierarchy, surface, chip, Featured and list presentation while retaining reminder and filtering logic.
- `src/features/events/presentation/event-list-card.tsx` — align list card presentation; retain bookmark/reminder affordances and data labels.
- `src/features/profile/presentation/profile-screen.tsx` — apply approved guest hero, live counts and account rows while retaining demo account and settings actions.
- `src/app/all-categories.tsx` — add Expo Router route for the approved All categories surface.
- `src/features/places/presentation/all-categories-screen.tsx` — grouped category grid, actual data counts and navigation through existing Explore destination.
- `src/features/places/domain/place.ts` — add the standalone `club` category to the type/category order.
- `src/data/mock-place-repository.ts` — add the exact single Low Tide demo place record and supplied location offset, without adding unsupported fields.
- `src/features/places/application/explore-search.ts` — add only the supplied Clubs synonyms; retain existing health aliases and precedence.
- `src/features/home/domain/home-events.ts` — preserve/update the Acoustic Evenings demo event's Low Tide association to the supplied `low-tide` / “Low Tide (demo)” reference if that record exists.
- `src/features/home/domain/home-collections.ts` — preserve the `laptop-band` association with Low Tide if present; do not rewrite its other members.
- `src/features/city-world/application/city-world-logic.ts` — preserve/add Low Tide to the existing Surprise Me fun pool when that pool/reference exists.
- `src/features/home/presentation/home-screen.tsx` — preserve/add the “Tonight?” Clubs share-text reference if present; do not alter unrelated Home content.
- `src/features/home/presentation/home-screen.tsx` — expose a dedicated Home All action callback, preserving the individual category shortcuts.
- `src/app/(tabs)/index.tsx` — route Home All to All categories; retain existing category/query routes.
- `tests/features/events-notifications-profile.behavior.test.tsx` — cover event/profile behavior and visual content where feasible.
- `tests/features/all-categories.behavior.test.tsx` — cover groups, data-derived counts, Home entry/back and category handoff.

## Approach by criterion

- AC-1/2: Restyle existing Events layout and event card with existing design tokens and artwork. Keep date/type state, selected filters, bookmarks, reminder queue/scheduler, notification route and record-derived labels unchanged.
- AC-3/4: Restyle Profile using existing guest/session state, places/events saved counts, navigation callbacks, and appearance controls. Keep demo authentication only.
- AC-5/6: Build the missing All categories view from approved group/order definitions, including Clubs before Malls and Things to do. Derive counts from `usePlaces()` and verified category data (one Low Tide demo), never hard-code a display-only count. Reuse shared bottom tabs, text, icons and tokens. Omit the prototype footer mentioning hospitals because it contradicts current health-category support in `docs/DESIGN.md`; do not invent replacement wording.
- AC-7/11: Category Pressable calls the existing Explore route with category query; Clubs uses `club`. Add exact data record with supplied metadata and illustration assets where present. Back returns Home.
- AC-12: Check and retain the specified Low Tide references in event, collection, Surprise Me and Home share flows where their current RN implementation has the corresponding v2.3 hook; avoid broad content changes.
- AC-8: Use ScrollView for long content and horizontal chip rows; use a two-column flex layout with measured gaps and minimum 44 pt targets. Verify the captured views on iPhone and compile/test shared React Native code for Android.
- AC-9/10/12: Keep existing Explore and Home flows intact except for the explicitly specified Clubs category, synonyms, record and Home All navigation; assert health-category behavior, demo labeling and retained v2.3 references.

## Testing approach

- Add Jest/RNTL coverage for Events filter/save/reminder controls and Profile existing navigation/count behavior alongside new appearance assertions.
- Add tests for every category group/order, counts from actual provider data, Home All navigation, category selection route params, and back behavior.
- Run `npm test`, `npx tsc --noEmit`, `npm run lint`, and `npx expo export`.
- Record Events, Profile, All categories top and scrolled on iPhone 16e with `xcrun simctl io booted recordVideo` to `qa-recordings/`; compare to corresponding approved stills and list residual differences. Preserve existing unrelated Task 9 failures in reporting.
