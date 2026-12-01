VERDICT: CHANGES
TOTALS: total=13 pass=9 fail=1 blocked=0 manual=3
REPEAT: yes
| ID | Perspective | Status | Method used | Evidence / note |
|---|---|---|---|---|
| TC-01 | Visual | MANUAL | Simulator recording | Existing iPhone 16e default capture; still comparison remains manual. |
| TC-02 | Visual | MANUAL | Simulator recording | Existing iPhone 16e results capture; still comparison remains manual. |
| TC-03 | Search | PASS | Jest full suite | Explore popular-search submit and clear assertions pass. |
| TC-04 | Search/filter | PASS | Jest full suite | Explore route category/query and category reset assertions pass. |
| TC-05 | Navigation | PASS | Jest full suite | Explore Map/Surprise actions and result handoff assertions pass. |
| TC-06 | Save | PASS | Jest full suite | Explore save shared state flow passes. |
| TC-07 | Data honesty | PASS | Jest full suite | Hospital/no-invented-distance assertions pass. |
| TC-08 | Regression | PASS | Jest full suite | Home/Saved regression suites pass. |
| TC-09 | Platform | PASS | Jest full suite | iOS/Android component render assertions pass; visual acceptance remains iOS only. |
| TC-10 | Verification | FAIL | `npm test -- --runInBand --watchman=false` | 173/180 passed; 7 reminder recovery/control tests fail in Task 9 suite. |
| TC-11 | Evidence | MANUAL | Simulator recordings | Default/results recordings exist; recording presence checked, still comparison manual. |
| TC-12 | Collection | PASS | Jest full suite | “opening a collection shows only its curated places…” passes. |
| TC-13 | Collection/filter | PASS | Jest full suite | Collection category narrowing and Back to Explore assertions pass. |
## Findings
- [build] TC-10 — Full Jest suite remains red: 7 failures in `tests/features/events-notifications-profile.behavior.test.tsx` reminder control/recovery tests; 173/180 pass. Same known Task 9 failures reported in prior round; Explore collection tests pass.
## Manual steps
1. On iPhone 16e, compare Explore default recording with `design-refs/stills/explore-default.png`; expected approved header, location, actions, search, chips, popular searches and collections.
2. On iPhone 16e, compare Explore results recording with `design-refs/stills/explore-results.png`; expected focused search and supported white result cards.
3. Review both saved recordings against the stills and note any remaining visual difference (blue floating gear overlay was reported in build.md).
