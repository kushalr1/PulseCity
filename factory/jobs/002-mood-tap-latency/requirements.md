# Requirements — 002 Remove ~0.4 s tap-to-fade delay on Home mood change

## Problem
Recording qa-recordings/01-home-mood-change.mp4 (Expo Go, dev) shows ~0.4 s from mood-chip release to the first changed frame.
Reproduction: open Home, tap and release a different mood chip (e.g. chill → social), count frames from release to first changed scene pixel at 60 fps.
Cause: the fade only starts in a `useLayoutEffect` after React re-renders the whole Home tree and mounts the new mood's layer set (city-world-mood-provider.tsx:56-70; city-scene.tsx:81-86, :123-128).

## Expected behaviour
- Permanent layer slots per scene surface (A/B, plus a fixed spare if retarget needs it); no per-mood mount/unmount. A mood change swaps the source of the incoming slot.
- The 800 ms easeInOutCubic fade starts on the UI thread in the same frame as the chip release, without waiting for a React commit.
- Unchanged: selection on onPress (release) only; dragging never changes mood; retargeting mid-fade freezes the on-screen blend and continues from it without a flash; one progress value drives base opacity and litCode/win/haze.

## Scope
In: city-world-mood-provider.tsx, city-scene.tsx (CitySceneImpl/MoodLayer), winter-city-scene.tsx, window-lights-canvas.tsx, scene-transition-opacity.ts, home-screen.tsx MoodChip, their tests.
Out: City World mood cross-fade; scene art; theme switching behaviour (must keep working); git writes.

## Acceptance criteria
- AC-1: In a `--no-dev --minify` bundle, tap-release → first changed frame is ≤ 2 frames (≤ 33 ms) at 60 fps, measured into qa-recordings/06-mood-tap-latency-prod.mp4; the dev-build number is reported too.
- AC-2: The progress animation (0→1, 800 ms, easeInOutCubic) is started by a UI-thread call issued from the chip's onPress handler, before/independent of React state commit (no useLayoutEffect start).
- AC-3: Each surface renders a fixed number of mood layer slots that never mounts/unmounts across mood changes; changing mood only changes the incoming slot's mood/source.
- AC-4: Mood changes only on onPress (release); onPressIn and drag/scroll gestures across chips never change mood.
- AC-5: Retargeting mid-fade (A→B at e≈0.5, then C) freezes the currently visible blend and fades from it to C; no frame shows a jump in any layer weight or light value (no flash), and rapid 3+ taps settle on the last mood.
- AC-6: One shared progress drives base layer opacity and the window-light litCode/win/haze blend; they stay in step through a fade and a retarget.
- AC-7: Reduced motion still switches mood with 0 ms duration; theme switch (city/winter) still shows the selected mood settled.
- AC-8: No regression: `npm test`, `npx tsc --noEmit`, `npm run lint` pass (except documented pre-existing node --test failures); Home focus pause (job 001) and City World mood behaviour unchanged.

## Assumptions and open questions
- Assumption: pure A/B (2 slots) cannot represent a 3-mood frozen blend; the plan uses a small fixed slot pool (A/B + spares up to the existing MAX_MOUNTED_MOODS=4) that is mounted once. If the user insists on exactly 2 slots, a mid-fade retarget collapses the blend to the dominant slot, which may flash — confirm at the gate.
- Assumption: all mood asset sets are preloaded (scene-preloader.ts preloadHomeMoodSets), so a slot source swap decodes within a frame; since easeInOutCubic is ~0 over the first frames, the React source swap landing 1–2 frames after the fade start is not visible. The incoming slot weight is held at 0 until its source matches the target mood id (UI-thread check), so a stale mood never shows.
- Latency measurement needs the orchestrator to tap the simulator (subagents cannot).
