Lane: express — single navigation/animation fix in Home presentation; no risk flags
Stack: react-native
Skills: none
Size: S
Risk: none
Reviews: code, tests
Design: none
Platform: ok

## Root cause (hypothesis — confirm before fixing)
- Route config is NOT the cause: src/app/_layout.tsx:75 already sets `place/[id]` to `animation: 'default', gestureEnabled: true`, and src/app/(tabs)/index.tsx:9 uses a plain `router.push`. Back animates, so the native stack itself is fine.
- Leading cause: src/features/home/presentation/home-screen.tsx:86 `useIsFocused()` flips to false the instant the push starts. That re-renders the whole HomeScreen (hero :149 and preview :175 CityScene), and in src/features/home/presentation/city-scene.tsx:170-181 the effect cancels animations and snaps `camera.value = 0` / `clock.value = 0` (same pattern in winter-city-scene.tsx:42-59). The heavy synchronous re-render plus scene snap on Home lands exactly on the push start, so the native push frame budget is lost and the transition shows as a cut (and Home visibly jumps underneath).
- Builder verification step: temporarily pass `focused` as constant true (or record with the blur effect short-circuited); if the push slides, the cause is confirmed. If not, also check `place/[id]` first render (place-details-screen.tsx:22 renders "Loading place…" when `places` is empty) and report `NEED:` rather than guessing further.

## Files to change
- src/features/home/presentation/home-screen.tsx — stop the focus flip from re-rendering the full tree at push time (e.g. keep focus in a Reanimated shared value via `useFocusEffect`, or defer the paused state until the transition ends with navigation `transitionEnd`).
- src/features/home/presentation/city-scene.tsx (and winter-city-scene.tsx if needed) — pause without snapping camera/clock to 0 while blurred (cancelAnimation only; resume from current value), so Home does not jump under the sliding screen.

## Approach per AC
- AC-1/AC-2: both rows share `onPlacePress`; fix is in the blur path, so both covered. Record 05-place-detail-push-fixed.mp4.
- AC-3: no change to back path; record back + swipe-back.
- AC-4: keep pause semantics; update/extend city-scene focus tests.
- AC-5: run npm test, tsc, lint; spot-record Explore → detail and City World open.

## Testing approach
Jest behaviour tests (Reanimated mocked, include runOnUI) for: scene pauses on blur without resetting camera to 0, resumes on focus; Home does not remount on blur. Visual proof via `xcrun simctl io booted recordVideo`.

## Memory notes
- `place/[id]` stack config is correct; push-cut issues come from Home's `useIsFocused` blur path, not route options.
