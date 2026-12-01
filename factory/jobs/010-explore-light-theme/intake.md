# Intake — Explore light-theme match

## Target

Explore screen default and results states in the PulseCity Expo / React Native app.

## Expected result

Match `docs/specs/EXPLORE-EVENTS-DESIGN.md` and approved `design-refs/` exactly. Keep light canvas, header/location, Surprise Me and Map actions, white search field, category chips, popular-search chips, Collections carousel, and white illustrated result cards. Preserve all working Explore behavior and existing data, assets, components, and theme tokens. Keep iOS and Android behavior aligned. Keep honest demo labels and do not invent listing facts.

## Verification

- `npm test`
- `npx tsc --noEmit`
- `npm run lint`
- Record Explore default and results on iPhone 16e simulator with `xcrun simctl io booted recordVideo`; save recordings under `qa-recordings/` and report remaining visual differences from the approved stills.

## Constraints

- No commit, push, reset, clean, stash, checkout, restore, or branch changes.
- Preserve existing dirty worktree and unrelated Task 9 work.
- No Android visual QA requested for this pass; keep implementation cross-platform.
