# Intake
- Target: Home mood chips → Home scene cross-fade. src/providers/city-world-mood-provider.tsx, src/features/home/presentation/city-scene.tsx (+ winter-city-scene.tsx, window-lights-canvas.tsx, scene-transition-opacity.ts), home-screen.tsx MoodChip.
- Problem (recorded qa-recordings/01-home-mood-change.mp4, Expo Go dev): ~0.4 s from chip release to first changed frame. Fade starts in a useLayoutEffect after React re-renders Home with new mood layers.
- Expected (user): permanent A/B layer slots (no per-mood mount/unmount; change mood = swap source of incoming slot) and start the 800 ms easeInOutCubic fade on the UI thread in the same frame as the release. Keep: select on onPress (release) only, drag never changes mood, retarget mid-fade freezes on-screen blend with no flash, one progress drives base opacity/litCode/win/haze.
- Measure: tap → first changed frame in a `--no-dev --minify` bundle (e.g. `npx expo start --no-dev --minify`), 60 fps `xcrun simctl io booted recordVideo` into qa-recordings/06-mood-tap-latency-prod.mp4; report the number. Also dev-build number for comparison.
- Tests: `npm test`, `npx tsc --noEmit`, `npm run lint`.
- Off limits: no git writes; CLAUDE.md rules. City World mood cross-fade is out of scope.
- Note: subagents cannot tap the simulator; the orchestrator records.
