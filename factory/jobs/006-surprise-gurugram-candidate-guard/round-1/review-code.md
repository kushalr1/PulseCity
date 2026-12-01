VERDICT: PASS

## Findings

- `getSurpriseCandidate` now requires `place.city === 'Gurugram'` alongside the existing demo-kind, health-category, and mood predicates (`src/features/city-world/application/city-world-logic.ts:26`). This enforces AC-1/AC-2 at the selector boundary instead of relying only on caller data scope.
- Regression coverage mixes a matching Bengaluru demo with Gurugram candidates, checks only-other-city input returns `null`, and protects mood filtering (`tests/features/city-world.behavior.test.tsx:48-68`). These tests exercise real selector behavior.
- Diff is limited to intended logic and behavior-test files for this task. The test file already had unrelated dirty changes before the task; review did not attribute them to this change.
- No issue found with requested scope. No UI, animation, health exclusions, or other recommendation surfaces changed.

## Verification notes

Builder reports TDD RED reproduced the Bengaluru candidate before the filter, then focused tests 12/12, full suite 134/134, TypeScript, and `git diff --check` passed. Reviewer did not rerun commands.
