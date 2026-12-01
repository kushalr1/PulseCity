# 006-surprise-gurugram-candidate-guard — Enforce Gurugram-only Surprise Me picks

Stage done · Size S · Stack react-native · Skills superpowers:test-driven-development · Risk none · Decision owner accepted

## What was built

Added a Gurugram city check to Surprise Me candidate eligibility. Added regression coverage for mixed-city candidates, no Gurugram candidate, and mood preservation. Existing demo-only and health-category exclusions remain unchanged.

## Verdicts

| Round | security | ux | ui | code | tests |
|---|---|---|---|---|---|
| 1 | N/A | N/A | N/A | PASS | PASS |

## Tests

5 total — 5 PASS · 0 FAIL · 0 BLOCKED · 0 MANUAL

| ID | Status | Evidence |
|---|---|---|
| TC-1 | PASS | `getSurpriseCandidate` receives both Gurugram and Bengaluru matching demos; test varies selector across five sample values and asserts every result is Gurugram. |
| TC-2 | PASS | Only Bengaluru candidate returns `null`. |
| TC-3 | PASS | Existing candidate test checks demo kind and excludes Pharmacy, Hospitals, Clinics & Doctors, Diagnostic Labs, and Pet Clinics from the full mock data; mixed test keeps result city scoped. |
| TC-4 | PASS | Mood-mismatched Gurugram demo is not selected when matching Gurugram demo is present. |
| TC-5 | PASS | Focused and full test commands both pass. |

Commands:

- `npm test -- --runTestsByPath tests/features/city-world.behavior.test.tsx` — PASS, 1 suite / 12 tests.
- `npm test` — PASS, 21 suites / 134 tests.
- `npx tsc --noEmit` — PASS.
- `git diff --check` — PASS.

TDD evidence: regression failed before implementation because Bengaluru could be selected and a Bengaluru-only list returned a candidate. Focused tests passed after adding the city predicate.

## Manual steps

None. This is pure candidate-selection logic; no UI changed.

## Pending user steps

Owner accepted this code fix. Separate Surprise Me visual checks for Skip, Winter, reduced motion, and exact animation timing remain open under Task 7.

## Changed files

- `src/features/city-world/application/city-world-logic.ts` — require `place.city === 'Gurugram'` for Surprise Me candidates.
- `tests/features/city-world.behavior.test.tsx` — add mixed-city, no-eligible-city, and mood regression cases.

These files had unrelated pre-existing dirty changes. The task changed only the described selector and tests; no reset, clean, commit, push, stash, or branch changes occurred.

## Suggested commit message

fix: restrict Surprise Me picks to Gurugram

## Open items

This fix does not sign off Surprise Me visual behavior. Existing dirty changes outside this task remain untouched.
