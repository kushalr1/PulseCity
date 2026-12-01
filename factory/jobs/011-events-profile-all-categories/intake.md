# Intake — 011-events-profile-all-categories

- **Target:** Events, Profile, and All categories screens; approved visual source is `docs/specs/EXPLORE-EVENTS-DESIGN.md`, `design-refs/stills/*.png`, `design-refs/Screen Recording 2026-11-27 at 7.01.52 PM.mov`, and `design-refs/assets/` if present.
- **Expected:** Make the remaining screens match the approved prototype exactly. Reuse existing components, theme tokens, data and illustrations; preserve working behavior and cross-platform support. Do not invent event details or other unsupported facts; keep demo content labelled.
- **Verification:** `npm test`, `npx tsc --noEmit`, `npm run lint`; record applicable screens on iPhone 16e simulator with `xcrun simctl io booted recordVideo`, save under `qa-recordings/`, and list remaining differences.
- **Restrictions:** Preserve existing dirty work. Do not commit, push, reset, clean, stash, or checkout. Do not regress Explore or alter unrelated Task 9 reminder behavior.

## Rework 2 instructions

- Fix the six unresolved reminder test failures. For each, determine whether this job caused it or whether it existed before this job, and document the evidence and fix. Leave TC-16 and TC-19 only if they are confirmed as the known Task 9 failures; note them separately.
- Do not run `npx expo run:ios`. Use Expo Go: run `npx expo start`, open the project in Expo Go on the booted iPhone 16e, then record with `xcrun simctl io booted recordVideo`.
- Save recordings in `qa-recordings/` for: Home “All” → All categories showing all groups and Going out → Clubs “1 in demo”; Clubs → Explore with Clubs filter and Low Tide; Events; Profile.
- Compare each capture with approved v2.3 sources and list remaining differences.
- Rerun `npm test`; target is all tests passing except the two confirmed Task 9 failures.

## User clarification — approved v2.3 Clubs source

Clubs is a standalone `club` category under “Going out”, ordered before Malls and Things to do. Label “Clubs”; `club` music-note outline icon (24 px, 1.75 stroke); tint `#7A3FC2`; icon tile 44×44, 14 radius, tint at 10% opacity. Count comes from data and should show “1 in demo”. Category card: radius 18, padding 14, gap 12, surface, 1 px inset line, pressed scale .97. Group heading: 12.5 px, weight 650, uppercase, .1em letter spacing, `--ink-3`, margin 24 20 8. Grid is two columns, gap 10, horizontal margin 16.

Port exactly this approved demo place: `low-tide`, “Low Tide Listening Room”, category `club`, area `cyber`, location offset dx .004 / dy .004 from Cyber City center (28.4950, 77.0890), kind `demo`, moods `social` and `chill`, description “A low-lit listening bar with vinyl sets and conversation-level volume.”, best for Date night and Music, vibe Moody and Intimate, address “Demo address · Cyber City”, price level 3, tag `metro`. Reuse supplied city/winter Low Tide illustrations if available. Preserve/implement existing v2.3 references when they exist in RN: Acoustic Evenings event at `low-tide` / “Low Tide (demo)”, `laptop-band` collection, Surprise Me fun pool inclusion, and “Tonight?” club share text. Search synonyms: club, clubs, bar, bars, nightlife, live music. Clubs tap from All categories and Explore category selector must open Explore filtered to `club`.

Footer note “More categories (banks, hospitals, petrol, laundry…) arrive with the places data provider.” should remain only if it does not contradict existing health categories; follow `docs/DESIGN.md` for health categories.
