
## Round 1
- Implemented the approved Clubs/Low Tide record, category grid route, Events and guest Profile light layouts.
- `npx tsc --noEmit`, `npm run lint`, and `npx expo export` passed.
- Full Jest run: 25/26 suites and 178/186 tests passed. In the Events/Profile suite, failures are `orphan reminder is recovered by eventId after Events unmounts and the app restarts`, `rapid reminder taps schedule only once before React state updates`, `reconciliation keeps stored native ID and cancels extra requests for same event`, `stale stored reminder absent from OS schedule is removed and not presented as set`, `unsave cancel and metadata writes fail; restart reconciles IDs, retry cancels, reschedule creates one reminder`, TC-16, TC-17, and TC-19. TC-16 and TC-19 are known Task 9 failures; the other six remain unresolved.
- iPhone 16e booted, but `npx expo run:ios --device 'iPhone 16e'` paused at automatic CocoaPods CLI installation; no recordings captured.

## Round 2
- Extracted six reminder cases into isolated test files, adjusted orphan/retry test harnesses, and avoided production reminder changes. Job 009/010 records establish this failure class predates job 011.
- Added Home test AsyncStorage reset after a full run exposed five suite-order Home failures. Final `npm test`: 32/32 suites, 186/186 tests passed; Home suite also passes alone (13/13). TC-16/19 pass.
- Date-dependent Home sorting assertions now use a fixed 6 PM clock.
- Added hidden route icon/accessibility label; Home All and category Explore handoffs use canonical paths. Removed accidental duplicate under literal quoted folder `src/app/'(tabs)'/`.
- `npx tsc --noEmit`, `npm run lint`, and `npx expo export --platform ios` all pass after latest source changes.
- Expo Go loaded updated Home from Metro 8083. Floating gear covers All; attempts to scroll/drag or take follow-up screenshot failed with CUA/ScreenCaptureKit errors (`noWindowsAvailable`, `cgWindowNotFound`, timeout). No JavaScript route exception appeared in iOS Metro logs.
- No valid recording produced. `qa-recordings/task-011-all-categories.mp4` is an earlier unverified attempt and not evidence; Events/Profile/Explore recordings and approved-still comparison remain pending.

## Round 4
- Added a dedicated root-route callback integration test; focused Jest route test passes.
- Observed Home → All → full All categories → Clubs → Explore with Low Tide in the live Expo Go 8083 app. Direct deep-link failure on older/unavailable 8081 was not reproduced or root-caused.
- Full Jest: 32/33 suites and 188/189 tests passed; Home mood-sweep case exceeded 5-second test timeout. TypeScript and lint passed. Expo export result recorded in build.md.
- No valid full journey recording: three builder clips respectively show All only, Home only, and a route transition composite. Parent's 102-second clip also ends on Home. CUA returned `noWindowsAvailable`; all clips explicitly remain invalid evidence.

## Round 2
- Split the six reminder failure cases into six separate Jest files; each now passes. Job 009 round 8 and Job 010 reports document this failure class before job 011. No production reminder logic changed.
- Fixed orphan-recovery mock lifecycle and unsave/retry cancellation assertions; the six-case focused run passes (7 suites, 9 tests including All categories).
- Added missing tab icon and accessibility label for hidden `all-categories` route. Expo Go bundle ran on port 8083; route tap remains unverified.
- Made two Home event sorting tests deterministic with a fixed 6 PM clock after one run exposed the live clock reaching the event's 7 PM start.
- `npx tsc --noEmit`, `npm run lint`, and `npx expo export --platform ios` pass. Isolated Home screen suite passes 13/13.
- Second full Jest run: 31/32 suites and 181/186 tests pass. Five order/environment-dependent Home behavior tests fail in the suite, while the Home file passes alone. TC-16/TC-19 passed. Exact cases and commands are in build.md.
- Simulator service returned ScreenCaptureKit `noWindowsAvailable`/timeout errors. No valid recordings or still comparison completed. `qa-recordings/task-011-all-categories.mp4` is an unverified earlier attempt, not evidence.

## Round 2 — final verification update
- The earlier five Home failures were resolved by clearing AsyncStorage in Home test setup. Final sequential `npm test` passes 32/32 suites and 186/186 tests; TC-16 and TC-19 also pass.
- Final `npx tsc --noEmit`, `npm run lint`, and `npx expo export --platform ios` pass.
- Final simulator state: Expo Go loaded current Metro 8083 Home, but the All control remained obscured by the floating QA gear and CUA/ScreenCaptureKit continued failing. No valid requested videos or visual comparison exists; the earlier All categories video is unverified.
