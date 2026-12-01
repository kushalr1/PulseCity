# Requirements — Gurugram-only Surprise Me candidates

## Problem

`getSurpriseCandidate` excludes real listings and health categories, and filters by mood, but does not enforce `place.city === 'Gurugram'`. It currently relies on its caller to pass only Gurugram data. A future wider data source could allow a non-Gurugram demo listing into Surprise Me.

## Acceptance criteria

- **AC-1:** Surprise Me selects only demo places whose city is Gurugram and whose moods include the selected mood.
- **AC-2:** Existing exclusions remain: real places, Pharmacy, Hospitals, Clinics & Doctors, Diagnostic Labs, and Pet Clinics are never selected.
- **AC-3:** Return `null` when no Gurugram demo candidate matches the selected mood and exclusions.
- **AC-4:** Focused and full automated test suites pass; no UI or unrelated flow changes.

## Out of scope

UI changes, edits to mock datasets, changes to Surprise Me animation or timing, other recommendation surfaces, and platform visual verification.

## Assumptions and open questions

- `place.city` uses canonical `Gurugram` for eligible records, as current mock data and district logic do.
- No open questions.
