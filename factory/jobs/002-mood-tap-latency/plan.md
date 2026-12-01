Lane: express — UI animation/perf change only; no db/auth/payments/sync/installers/sensitive-data. Touches ~5 source files plus tests (M).
Stack: react-native
Skills: none
Size: M
Risk: none
Reviews: code, tests
Design: none
Platform: ok (latency number needs orchestrator simulator tap + recording)

## Root cause
- src/providers/city-world-mood-provider.tsx:44-53 — `beginMoodTransition` only cancels progress and sets React state; the animation start is deferred to the `useLayoutEffect` at :56-70, which runs after the re-render of the Home tree.
- src/features/home/presentation/city-scene.tsx:81-86 and :123-128 — the re-render mounts a new `MoodLayer` (full CitySceneLayers: images, Skia window lights) for the new mood key, so the commit before the layout effect is heavy (~0.4 s in dev).
- city-scene.tsx:92-107 — the surface's display retarget waits for `pending` (written in a layout effect) to match `activeTransitionId`, chaining a second React dependency.

## Files to change
- src/providers/city-world-mood-provider.tsx — `beginMoodTransition` calls `runOnUI` directly: freeze held = progress, bump activeTransitionId, set a UI-thread `targetMood` shared value, start withTiming(1, 800 ms, easeInOutCubic). React state (`mood`, for chips/labels) updated after, non-blocking (startTransition). Remove the start-in-layout-effect; keep finish timer / reduced motion.
- src/features/home/presentation/city-scene.tsx — replace mood-keyed `order` list with fixed slot pool (slots keyed `slot-0..n`, mounted once). Slot→mood assignment lives in a shared value updated in the same worklet (incoming = least-visible slot); React mirrors it to set the slot's `mood` prop (source). Retarget via existing `retargetWeights` on the UI thread inside `useAnimatedReaction` on activeTransitionId reading `targetMood` shared value (not React `pending`). Slot weight = moodLayerWeight for the slot's mood, gated to 0 until the slot's rendered mood equals its assigned mood.
- src/features/home/presentation/winter-city-scene.tsx — same slot use if it renders mood layers (verify; currently ignores `mood`).
- src/features/home/presentation/window-lights-canvas.tsx — keep lights on one slot driven by `lightProgress`/`lightBlend`; palette target taken from the UI-thread target, not the React target slot.
- src/features/home/application/scene-transition-opacity.ts — add pure worklet helpers for slot selection / gating; drop `incomingMoodOpacity`/`outgoingMoodOpacity` if unused.
- src/features/home/presentation/home-screen.tsx — MoodChip keeps onPress only; no change expected beyond wiring.
- tests: scene-transition-opacity, home-screen, city-world behavior tests updated/added.

## Approach per AC
- AC-1/2: start on UI thread from onPress (above); measure with prod bundle recording (orchestrator).
- AC-3: fixed slot pool; test asserts the same slot testIDs/instances survive mood changes (no unmount).
- AC-4: unchanged MoodChip; regression test for onPressIn/drag.
- AC-5: `retargetWeights` at the held frame in the same worklet as the restart; unit tests over weights continuity.
- AC-6: `lightProgress` derives from the same progress/display; test asserts equal values.
- AC-7: duration 0 path + theme reset to settled display.
- AC-8: run the three commands.

## Testing approach
Jest unit tests for pure worklet helpers; behavior tests with Reanimated mock (runOnUI) for provider ordering (animation started before state commit) and slot persistence; manual prod-bundle 60 fps recording for latency.

## Memory notes
- Mood fade must start in runOnUI from the press handler; React only swaps slot sources.
