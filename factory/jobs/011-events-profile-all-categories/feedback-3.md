# Feedback 3 — simulator findings, 1 Dec 2026

Owner rejects accepting job 011 until findings below are fixed and rechecked. These are user-provided observations from five Expo Go recordings compared frame by frame to `design-refs/stills/`; treat as authoritative evidence and do not repeat the earlier assumption that the QA gear covers Home All.

## P0: All categories blank

Tapping Home → All opens a fully empty dark navy screen with no title, cards, or back control, then returns to Home. QA gear sits near Parks and does not cover All. Find and fix the route/render cause (including route ownership, provider dependencies, scene/focus code, and runtime errors). Match `design-refs/stills/all-categories.png` and `all-categories-scrolled.png`. Re-record and verify Home → All groups (Everyday, Food & drink, Active & outdoors, Going out) → Clubs “1 in demo” → Explore with Clubs filter → Low Tide listed.

## Explore collection filter

When a collection is open (for example “Slow tables, long chats”), selecting a category chip must clear the active collection before filtering. Current behavior combines filters and shows “No places found” for Clubs. Match approved v2.3 `clearcoll` behavior. Add regression coverage and re-record collection → Clubs.

## Events

- Featured overline must be `MUSIC · UNDER ₹500` (category · price), not `MUSIC · DEMO`.
- Featured date must be `Mon, 30 Nov · 8:00 PM`, not `In 3 days · 8:00 PM`.
- Verify Free filter includes existing free demo events: Sunday Morning Run Club, Winter Birdwatching Morning, Heritage Sketch Walk. Do not invent or relabel event data.

## Profile

Add approved city scene illustration as guest card background, matching `design-refs/stills/profile.png`.

## Location icon

Use approved map-pin icon for location control on Home, Events, and Explore.

## Constraints and verification

Preserve existing working behavior and data honesty. No behavior change to reminder logic. Do not use `npx expo run:ios`; run Expo Go with `npx expo start` on booted iPhone 16e and capture via `xcrun simctl io booted recordVideo` in `qa-recordings/`. Run `npm test`, `npx tsc --noEmit`, and `npm run lint`; previous baseline was 32 suites / 186 tests passing. Existing `act(...)` and intentional `disk full` console warnings were test warnings, not test failures; previous round also removed these warnings in reminder tests.
