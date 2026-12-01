# Build — 002-mood-tap-latency — round 3
## Changed files
Round 2 additions:
- src/features/home/application/qa-mood-script.ts (new) — QA timed mood scripts, gated by `__DEV__ || EXPO_PUBLIC_QA_MOOD=1`.
- src/features/home/presentation/home-screen.tsx — two QA corner triggers (only when the gate is on) + `qaTrigger` style.
- src/features/home/presentation/city-scene.tsx — `CitySceneLayers` wrapped in `memo`; reaction calls `dropUnrenderedMoods`.
- src/features/home/application/scene-transition-opacity.ts — `dropUnrenderedMoods`.
- tests/features/qa-mood-script.behavior.test.tsx (new); tests/features/scene-transition-opacity.behavior.test.tsx — no-pop test.
Round 1 list:
- src/providers/city-world-mood-provider.tsx — `beginMoodTransition` (Home) activates on the UI thread inside the press; new `targetMood` shared value; `setMood` (City World) keeps the deferred layout-effect start; `previousProgress` removed (no consumers).
- src/features/home/presentation/city-scene.tsx — mood-keyed layer list replaced by 4 permanent slots (`MoodSlot`); slot assignment/retarget done on the UI thread in `useAnimatedReaction`.
- src/features/home/application/scene-transition-opacity.ts — added `SCENE_MOODS`, `initialSlotMoods`, `pickSlotForMood`, `slotLayerWeight` (worklets).
- tests/features/home-screen.behavior.test.tsx — reanimated mock: stable shared values, reaction re-evaluates per render; retarget test replaced by slot-persistence sweep test.
- tests/features/city-world.behavior.test.tsx — records withTiming; new tests for UI-thread start in press and deferred City World path.
- tests/features/scene-transition-opacity.behavior.test.tsx — slot helper tests.
(Other files in `git status` are pre-existing job 001/WIP changes. home-screen.tsx, winter-city-scene.tsx, window-lights-canvas.tsx needed no change: MoodChip already uses onPress only; winter scene ignores mood; lights canvas already takes liveBlend/progress.)

## What was done
- Press -> `runOnUI` worklet in the same handler: cancel progress, held=progress, set `targetMood`, bump `activeTransitionId`, restart `withTiming(1, 800, inOut cubic)`. React state (mood, from, id) follows in `startTransition`.
- Home surfaces hold 4 slots mounted once (initial moods: current + chip order). UI reaction on `activeTransitionId` reads `targetMood`, `retargetWeights` at held frame, reuses the slot already holding the mood or re-points the least visible slot (drops its frozen entry), then `runOnJS` mirrors the assignment so React swaps that slot's source. Slot weight is 0 until `rendered[i] === assigned[i]`.
- Lights are drawn by the top slot (index 3) from the shared `lightBlend`/`lightProgress`; palettes for all moods are precomputed per surface/theme for the worklet.
- All slots run `active` + `animateEntrance` so their cameras/clocks stay aligned (frozen layers previously reset camera to 0).

## Per criterion
- AC-1: partial — implemented (UI-thread start in press); latency number needs orchestrator recording (prod bundle; also report UI-thread start time per feedback-1).
- AC-2: done — provider:`activateOnUI` called from `beginMoodTransition`; test in city-world.behavior.
- AC-3: done — city-scene.tsx `MoodSlot`; sweep test in home-screen.behavior.
- AC-4: done — MoodChip untouched (onPress only); existing pressIn/pressOut test passes.
- AC-5: done (unit) — retargetWeights at held frame in the reaction; unit tests for continuity/slot pick/gate. Visual no-flash (TC-10) is manual.
- AC-6: done — `lightProgress` and slot opacity share `displayProgress`; unchanged derivation.
- AC-7: done — duration 0 when reduced motion; theme change resets slots + display settled (layout effect).
- AC-8: done — see below.

## Round 1 responses
- feedback-1 (pool of up to 4 slots accepted): implemented as 4 permanent slots.
- feedback-1 (measure UI-thread start + first changed frame): not done by builder; no temporary log added (orchestrator to measure).

## Build & tests run
- `npm test` -> 20 suites / 126 tests passed
- `npx tsc --noEmit` -> clean
- `npm run lint` -> clean

## Pending user steps
none (simulator recording/latency measurement by orchestrator)

## Notes for reviewers
- Mount cost: 4 full layer sets per surface now mount at startup (previously 1); check Home first-render/perf and UI-thread load from 4 camera/clock/star animations per surface.
- Draw order is now fixed by slot (not "incoming on top"); lights sit above all slots' layers, so another slot's `near` layer can draw under lights.
- Slot source swap lands 1-2 React frames after the fade starts; gated to weight 0 until it matches (easing is ~0 early).
- City World keeps the old deferred start path via `setMood`; Home surfaces still follow it through `targetMood` + `activeTransitionId`.
- Rare: with 5+ visible moods the least visible slot is dropped from the blend.

## Memory notes
- Home mood fade now starts in runOnUI from `beginMoodTransition`; City World still uses `setMood` (deferred start via layout effect).

## Round 2 responses (feedback-2)
1. QA hook — done. Two translucent magenta 36x36 buttons at the top-left of the Home hero (below the status bar): left `qa-mood-retarget` (social at 0 ms, nature at 400 ms = e~0.5), right `qa-mood-rapid` (social, nature, active, foodie at 0/150/300/450 ms). Reset to chill first (chip) before each run so the first change is not a no-op. Enabled in dev automatically; for the prod bundle start with `EXPO_PUBLIC_QA_MOOD=1 npx expo start --no-dev --minify`. Without that env a release build renders nothing. Fire by tapping the button (simulator tap, or e.g. `xcrun simctl`-driven tap) then record.
2. Dev-build stall — partial. Not measurable by builder (no simulator). Shrunk the commit: `CitySceneLayers` is now `React.memo`, so the mood-change re-render of Home no longer rebuilds all 4 slots x 2 surfaces layer trees (only the slot whose source swaps, and the light slot whose static blend changes). Mood React state was already in startTransition. If the dev freeze persists, the remaining cost is the Home list re-render and native mount of the swapped slot; needs a profile.
3. 1-frame jump — fixed. `dropUnrenderedMoods` zeroes (after retarget at the held frame) any mood whose slot has not rendered its source yet, matching the 0 that was actually drawn; unit test covers it.
4. AC-1 target unchanged (no code).

## Build & tests run (round 2)
- `npm test` -> 21 suites / 129 tests passed; `npx tsc --noEmit` clean; `npm run lint` clean.

## Round 3 responses (feedback-3)
Changed: city-scene.tsx (SLOT_COUNT = 6, reaction uses `retargetSlots`), scene-transition-opacity.ts (`retargetSlots`), tests: scene-transition-opacity (4-retarget repro), home-screen (6 slots).
1. Rapid 4-mood snap — fixed (cause by reasoning + unit repro, not re-recorded). With 4 slots for 6 moods the 4th new mood (foodie) had to re-point a slot; that slot is gated to weight 0 until React renders its new source. With the slow dev commit the source landed after the fade had mostly/fully elapsed, so it popped in at the current progress (snap, no fade). Unit test `runRapid(4)` shows a swap is required; `runRapid(6)` shows zero swaps and continuous weights. Fix: one permanent slot per mood (6), so a slot's source never changes and nothing waits on React. This supersedes the feedback-1 "up to 4 slots" cap; cost: 6 layer sets per surface mounted at startup (12 total vs 8) - needs startup/fps check on the orchestrator's recording.
2. Dev commit stall — partial, cause not proven. Builder cannot profile. Removed one candidate: no slot source swap or Skia canvas/image re-creation happens on mood change now (slots never re-point; layers memoized). Remaining suspect: the Home React commit itself (HomeScreen re-render of picks/collections/chips on the mood state) native-mounting on the main thread; the QA-hook recording will show whether gaps remain. Next step if so: profile HomeScreen commit (React Profiler / Perfetto-equivalent) and split mood-dependent lists out of the chip-row render.

## Build & tests run (round 3)
- `npm test` -> 21 suites / 131 tests passed; `npx tsc --noEmit` clean; `npm run lint` clean.
