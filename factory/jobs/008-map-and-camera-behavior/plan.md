# Plan — Task 8: Map and camera behavior

Stack: react-native  
Skills: none  
Size: M  
Risk: none  
Reviews: security, ux, ui, code, tests  
Design: none  
Platform: ok — physical iPhone acceptance (MANUAL); Android verification deferred follow-up

## Implementation sequence

1. Inspect existing Map placeholder, map spike route, listing data, navigation state, and installed map package before editing. Preserve unrelated dirty work.
2. Define pure zoom helpers for radius-fit zoom and Open in Map zoom selection. Keep radius fit deterministic and clamp its result to 10–16; use 16 for landmarks and 14 for areas. Do not introduce fabricated geographic inputs.
3. Build Map screen with `react-native-maps` and OSM `UrlTile`; add persistent visible OSM attribution. Keep map mounted or preserve its camera state across tab switches using the least invasive existing navigation/state pattern.
4. Add Gurugram demo markers according to existing data. Exclude all hospital records because none has coordinates. Keep fictional listings clearly demo-labelled and do not invent map locations.
5. Track user pan separately from category selection. Reveal “Search this area” after a user pan only; filtering categories must leave camera and pan state unchanged. Keep map gesture updates off the React render path where feasible so gestures do not trigger map remounts or camera movement.
6. Add gesture-safe sheet behavior and preserve native pan/pinch. Do not disable pinch or let sheet interaction capture map gestures unintentionally.
7. Add directions handoff for real landmarks using supplied `directionsQuery`: Apple Maps on iOS; Google Maps when available on Android. Fictional listings show the no-real-address message and expose no directions action.
8. Add pure zoom unit tests. Run `npm test` and `npx tsc --noEmit` after implementation, as required by intake.
9. Complete physical iPhone acceptance, recording outcomes for tile display, attribution, pan/pinch, camera persistence, sheet gestures, markers, and directions handoff.

## Review gate

This job contains planning artifacts only. Stop here for owner review. Do not edit app or test code until owner approves the plan.

## Constraints

- No fabricated coordinates; no hospital pins.
- No offline tile caching or prefetching.
- Do not reset, clean, commit, push, stash, or change branches.
- Preserve unrelated work and existing dirty changes.

## Deferred Android follow-up

Verify Android OSM tiles and attribution, map gestures, camera persistence, sheet interaction, markers, and Google Maps directions handoff when available. This follow-up does not block Task 8 acceptance. Keep Android behavior in cross-platform implementation.
