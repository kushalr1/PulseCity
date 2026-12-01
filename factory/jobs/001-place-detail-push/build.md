# Build — 001-place-detail-push — round 2
## Changed files
- src/features/home/presentation/city-scene.tsx — on blur (active && !focused && !reduceMotion) the effect now only cancels animations and returns; camera/clock/train are no longer snapped to 0. Snap-to-0 kept for inactive/reduce-motion.
- src/features/home/presentation/winter-city-scene.tsx — same change.
- src/features/home/presentation/home-screen.tsx — useIsFocused replaced by useFocusEffect + state; blur cleanup schedules the scene pause 450 ms later (no render at push start); refocus cancels the timer.
- src/features/home/presentation/winter-city-scene.tsx (also) — resume scales camera/clock first-leg duration by distance left.
- tests/features/scene-focus-pause.behavior.test.tsx (new) — TC-4/TC-5 for CityScene and WinterCityScene (cancel on blur, value not reset, restart on focus).
- tests/features/home-screen.behavior.test.tsx, tests/navigation/saved-flow.behavior.test.tsx — expo-router mock now provides useFocusEffect.
(Other files in git status were modified before this job.)
## What was done
Removed the Home scene snap-to-0 on blur, so Home does not jump under the pushed screen and resumes from its current position on focus.
## Per criterion
- AC-1/AC-2: partial — code fix in place; NOT verified by recording (see Pending).
- AC-3: not touched (back path unchanged); unverified visually.
- AC-4: done — pause kept (cancelAnimation), resume via same effect on focus. No new Jest test (see Notes).
- AC-5: automated checks pass.
## Round 2 responses
- [build|blocking] home-screen re-render at blur: fixed in code (useFocusEffect, deferred pause); recording still pending (no tap tooling).
- [build|minor] Jest test for pause/resume: fixed (new test file).
- winter resume speed: fixed (first leg scaled; subsequent repeat loops start from the paused value, a small residual).
## Build & tests run
- npm test → 20 suites / 120 tests pass
- npx tsc --noEmit → clean
- npm run lint → clean
## Pending user steps
- Root-cause confirmation and 05-place-detail-push-fixed.mp4 NOT done: no tool in this session can tap the simulator (no idb/maestro; simctl has no tap). Run: `xcrun simctl io booted recordVideo qa-recordings/05-place-detail-push-fixed.mp4`, tap a Home pick row and a Nearby row, back + swipe-back, then Ctrl-C.
## Notes for reviewers
- Risk: the plan's leading hypothesis is the full HomeScreen re-render on `useIsFocused()` flip. I removed only the scene snap; the re-render itself remains. If the recording still shows a cut, next step is moving focus into a shared value / deferring blur to transitionEnd in home-screen.tsx (:86, :149, :175), or check place/[id] first render.
- No Jest test added for blur-without-reset: the Reanimated mock's useSharedValue returns a new object per render, so camera.value cannot be asserted without a larger mock rework.
