# Plan — City World opening/train continuity

Stack: react-native  Skills: none  Size: M  Risk: none
Reviews: code, tests  Design: none
Platform: iPhone 16e simulator recording required for visual acceptance; simulator UDID supplied in intake; automated checks remain headless.

## Approach

1. Trace the current Home preview train clock, opening press/preload path, City World route transition, and full-scene train clock. Compare current and approved recordings/specs to locate the exact discontinuity or blank-frame interval before changing behavior.
2. Keep the native slide-up and its slide-down close. Transfer or synchronize the preview’s train/scene animation phase with the full-screen scene for the opening interval so the train is visibly moving through the transition. Avoid a new independent animation that resets to a different train position.
3. Ensure the full scene’s required assets are ready before they are exposed, while retaining an honest fallback if preload fails. Do not add a long fixed wait that makes the button feel unresponsive.
4. Add focused pure/component coverage for the phase handoff and route/open-close invariants. Keep existing mood transition behavior intact; update tests only where the transition ownership changed.
5. Run `npm test`, `npx tsc --noEmit`, and `npm run lint`. Capture the opening/closing flow with `xcrun simctl io booted recordVideo` on the supplied simulator and inspect the recording against the approved reference. Report any unavailable simulator check as MANUAL.

## Likely files

- `src/features/home/presentation/home-screen.tsx`
- `src/features/home/presentation/city-scene.tsx`
- `src/features/home/application/scene-preloader.ts`
- `src/features/city-world/presentation/city-world-screen.tsx`
- `src/app/_layout.tsx`
- focused transition/navigation tests and `docs/HANDOFF.md` / `docs/TASKS.md` only if needed

## Constraints

- Preserve all pre-existing uncommitted changes, do not use Git history/worktree cleanup operations, and do not commit or push.
- Keep scope to the City World open transition; do not bundle Surprise Me, Map, or general mood retargeting.
- The full-screen native route must remain gesture-compatible and use the existing scene asset/preload pipeline.

## Verification

- Unit/component test demonstrates continuous train phase or equivalent observable continuity across the handoff.
- Navigation test retains native slide-up and slide-down configuration and Home scroll preservation.
- Full test suite, typecheck, and lint run and their actual results recorded.
- Simulator clip visually demonstrates moving train during the slide and no dark/blank frame.
