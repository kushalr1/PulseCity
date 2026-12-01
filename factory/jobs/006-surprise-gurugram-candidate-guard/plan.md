Stack: react-native   Skills: superpowers:test-driven-development   Size: S   Risk: none
Reviews: code, tests   Design: none
Platform: automated unit coverage; no device checks required.

## Plan

1. Add a focused failing test with a matching-mood demo place from another city mixed with Gurugram candidates. Assert the picker never returns the other-city record; add an all-ineligible input case expecting `null`.
2. Run `npm test -- --runTestsByPath tests/features/city-world.behavior.test.tsx` and confirm the new city-scope test fails for the expected reason.
3. Add the smallest filter in `getSurpriseCandidate`: `place.city === 'Gurugram'`. Preserve existing demo, health-category, and mood predicates.
4. Re-run the focused test, then `npm test`.
5. Confirm only the intended logic/test files changed; preserve all pre-existing dirty files.

## Stop condition

Stop when focused and full tests pass. Do not change UI, data fixtures outside focused test input, animation behavior, or unrelated selectors.
