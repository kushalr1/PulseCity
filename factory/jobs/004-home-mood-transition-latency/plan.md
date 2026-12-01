# Plan — Home mood transition latency

Stack: react-native  Skills: none  Size: M  Risk: none
Reviews: code, tests  Design: none
Platform: iPhone 16e simulator recording required for visual acceptance; automated checks remain headless.

## Approach

1. Reproduce and measure tap-to-chip feedback, scene start, window-light start, and transition completion in the current build. Compare development and `--no-dev --minify` if available. Separate observed timing from inferred cause.
2. Trace the mood tap from `home-screen.tsx` through the provider's UI-thread shared values and into each visible `CityScene` layer and light shader. Use logs/profiling to identify the exact boundary causing any delay or stall.
3. Write a focused failing unit/component test for the confirmed cause before production changes. Keep a single progress clock, 800 ms `easeInOutCubic`, progressive window-light interpolation, latest-mood retarget continuity, reduced motion, and shared Home/City World mood behavior.
4. Apply the smallest fix to the measured cause. Keep the change limited to Home mood start/freeze behavior; do not change the confirmed City World route transition or unrelated features.
5. Run `npm test`, `npx tsc --noEmit`, and `npm run lint`. Record and inspect the Home mood flow on the supplied iPhone 16e simulator; capture a `--no-dev --minify` recording if the setup permits. Report unavailable checks as MANUAL.

## Likely files

- `src/providers/city-world-mood-provider.tsx`
- `src/features/home/presentation/home-screen.tsx`
- `src/features/home/presentation/city-scene.tsx`
- `src/features/home/application/scene-transition-opacity.ts`
- Focused tests for provider activation, scene opacity/retargeting, and Home mood selection.

## Risks

- Moving work to the UI thread can preserve animation timing but leave React-rendered picks/labels behind; test visual and state consistency.
- A rapid second tap during an active blend may expose a discontinuity not seen on single transitions.
- Development and minified bundles may have different main-thread stalls; use both recordings where available.
- Home keeps multiple mood scene slots mounted; do not expand mount count or memory without measuring it.
