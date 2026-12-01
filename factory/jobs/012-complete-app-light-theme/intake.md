# Intake — 012-complete-app-light-theme

## Request
Apply the supplied approved v2.3 light interface as the theme for the complete PulseCity app, including place details such as Low Tide Listening Room and event details. Use the screenshot of the white event-detail page as the visual direction. Preserve illustrations, content, interactions, and demo labels unless the design requires a surface color change.

## Scope
All screens and shared UI surfaces across iOS and Android: Home, Explore/search/results/collections, All categories, Events/event details, Profile, place details, Map, City World/Surprise, saved, notifications, sign-in, and overlays/sheets/modals.

## Expected result
App chrome, page backgrounds, cards, typography, controls, and supporting surfaces use one coherent light theme based on the supplied v2.3 page screenshot. Preserve dark image/artwork where it is part of the illustration itself; prevent text and controls from losing contrast. No page should remain dark solely because it uses old global dark theme tokens.

## Verification
Run `npm test -- --runInBand --watchman=false`, `npx tsc --noEmit`, `npm run lint`, and `npx expo export`. Record changed screens in Expo Go on the iPhone 16e with `xcrun simctl io booted recordVideo` into `qa-recordings/`, and compare against the supplied screenshot and approved references.

## Constraints
Cross-platform iOS + Android. Reuse theme tokens, components, existing data and illustrations. No new visual language. Do not commit, push, reset, clean, stash, or change branches. Never invent ratings, hours, prices, live events, addresses, or travel times.
