# Factory memory
Shared, repo-wide notes. Every agent reads this; only the orchestrator writes it.
Each entry: `- <date> (<job id>) <fact>`. Keep it short; delete entries that turn out wrong.

## Repo facts

## Pitfalls
- 2026-11-26 (001) useIsFocused in HomeScreen re-renders the whole Home tree at push start and kills the native slide; use useFocusEffect + deferred pause
- 2026-11-26 (002) Home's React commit after a mood change blocks the UI-thread fade ~230 ms even in a --no-dev bundle; memoising scene layers did not help — profile before guessing
- 2026-11-30 (010-explore-light-theme) Full npm test remains red from seven Task 9 reminder recovery failures; do not attribute them to Explore without evidence.
- 2026-11-30 (010-explore-light-theme) Simulator floating blue gear overlay obscures top-left title in iPhone recordings.

## Decisions

## Lessons
- 2026-11-26 (001) Builder/tester subagents cannot tap the simulator; orchestrator must make recordings with the iOS Simulator tool
- 2026-11-26 (002) Simulator tool taps are ~0.8 s apart; a true mid-fade retarget needs a scripted touch or a test hook
- 2026-11-26 (005-surprise-me-review) Saved footage can show states, but exact animation timing needs tap markers and frame-level measurement; tests do not replace visual proof.
- 2026-11-26 (006-surprise-gurugram-candidate-guard) Enforce city scope at selector boundaries even when current callers pass city-filtered datasets.
- 2026-11-26 (007-surprise-me-device-qa) Screen recordings without visible tap instants can prove visible states, but not phase timing or immediate response.
