# Build report — Home mood transition latency

## Round 1 status

**Status: BLOCKED for implementation; visual case remains MANUAL.** No source changes made. The supplied acceptance requires a current simulator reproduction and a failing regression test before changing code. I could inspect the booted iPhone 16e simulator and decode saved recordings, but could not produce a fresh chip tap recording from this environment.

## Baseline evidence

- Current provider starts `progress` on the UI thread in `beginMoodTransition`, before scheduling the React state update in `startTransition` (`src/providers/city-world-mood-provider.tsx:65-78`). Home's chip calls this callback from `onPress`, after release (`src/features/home/presentation/home-screen.tsx:614-620`). The scene and lights read the shared progress (`src/features/home/presentation/city-scene.tsx:121-140`). This code path has no React commit or layout-effect gate before starting the Home transition.
- Prior accepted Task 002 evidence remains valid as a historical regression: round 3 reports a 14-frame / ~233 ms production fade freeze and 5–9 frame development commit stalls. Task 004 needs a fresh measurement because current Home source and the earlier recordings do not prove the same symptom still occurs.
- I decoded `qa-recordings/01-home-mood-change.mp4` (60 fps, 11.52 s). On the first visible Chill→Social change, the selected-chip visual change and a large scene change both occur at 2.067 s (frame 124); the next large scene difference is at 2.083 s (frame 125). This older clip therefore does not show a 0.4 s delay at its measured transition. It is not a current build recording and cannot establish current acceptance.
- The current simulator is booted as iPhone 16e, UDID `09AE1D69-2F61-48F0-8785-B7077E793360`. Screen capture works. No simulator tap automation is available in this run, so I did not claim current visual timing or make a speculative code change.

## TDD gate

No new regression test was added. The current source already starts Home progress before React state scheduling, and the available video shows chip-selection/scene change in the same frame. A test written for a different inferred defect would not be a valid failing regression. Need fresh current-build tap timing to confirm the reported issue and identify a failing invariant first.

## Checks

- Read Task 004 intake, requirements, plan, test cases, and approval feedback.
- Inspected current provider, Home mood-chip handler, and scene progress consumers.
- Probed the supplied simulator; confirmed booted device and captured a current screenshot to `/tmp/pulse-current.png`.
- Analyzed saved `qa-recordings/01-home-mood-change.mp4` with FFmpeg/FFprobe frame metrics. This is historical evidence only.
- Did not run test, typecheck, or lint commands because no code changed and implementation is stopped at the reproduction gate.

## Open items

1. Record a fresh current-HEAD Home mood tap in dev and `--no-dev --minify`; measure release/selected-chip frame to first changed scene and window-light frames.
2. If the current build reproduces delay/freeze, write the smallest failing test for the measured boundary, verify red, then implement and re-record.
3. Run `npm test`, `npx tsc --noEmit`, and `npm run lint` after any confirmed fix.
