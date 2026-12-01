# Requirements — Fix place-detail push animation

## Problem
Tapping a place row on Home (panel pick row or Nearby row) pushes `place/[id]` as an instant one-frame cut instead of a slide. Back already slides right (~150 ms) and Home keeps its position. Evidence: qa-recordings/04-place-detail-push-back.mp4.

Reproduction: Expo Go, iPhone 16e sim → Home → tap a pick row ("Open <place>") → detail appears in one frame with no slide.

## Expected behaviour
Push slides in from the right over ~150–200 ms (docs/specs PASS3-FIX-SPEC line 230, native stack push). Back unchanged (spec line 231).

## Scope
- In: Home → place detail push transition; whatever on Home's blur path suppresses it.
- Out: tab bar visibility on detail; City World modal; Explore/Saved behaviour beyond regression checks.

## Acceptance criteria
- AC-1: Tapping a Home pick row pushes Place Details with a visible right-to-left slide lasting ~150–200 ms (recorded, ≥3 intermediate frames).
- AC-2: Tapping a Home Nearby row behaves the same as AC-1.
- AC-3: Back (button and swipe gesture) still slides out to the right and Home keeps scroll, mood and panel state.
- AC-4: Home ambient scene animation still pauses when Home is not focused and resumes on return (no regression in city-scene / winter-city-scene focus handling).
- AC-5: No regression in other stack transitions (Explore → detail push, City World slide-up modal, Saved push); `npm test`, `npx tsc --noEmit`, `npm run lint` pass (2 known pre-existing node --test failures excepted).

## Assumptions and open questions
- Route config is already correct (`animation: 'default'`), so the cause is on the Home side at the moment of blur — see plan.md; the builder must confirm it with a recording before fixing.
- Not blocking: whether Explore → detail push also cuts (would tell whether the cause is Home-specific).
