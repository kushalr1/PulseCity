VERDICT: CHANGES
TOTALS: total=13 pass=9 fail=1 blocked=0 manual=3
REPEAT: yes
| ID | Perspective | Status | Method used | Evidence / note |
|---|---|---|---|---|
| TC-01 | Visual | MANUAL | Simulator recording | Existing iPhone 16e default capture; still comparison carried from r2, Explore files unchanged. |
| TC-02 | Visual | MANUAL | Simulator recording | Existing iPhone 16e results capture; still comparison carried from r2, Explore files unchanged. |
| TC-03 | Search | PASS | Jest suite | Carried from r2; search submit and clear assertions pass, relevant files unchanged. |
| TC-04 | Search/filter | PASS | Jest suite | Carried from r2; category/query route assertions pass, relevant files unchanged. |
| TC-05 | Navigation | PASS | Jest suite | `Real map uses selected district, then Surprise destination, then selected current area` passes. |
| TC-06 | Save | PASS | Jest suite | Carried from r2; shared saved-state flow passes, relevant files unchanged. |
| TC-07 | Data honesty | PASS | Jest suite | Carried from r2; verified hospital and demo field assertions pass, relevant files unchanged. |
| TC-08 | Regression | PASS | Jest suite | Carried from r2; shared card/chip behavior passes, relevant files unchanged. |
| TC-09 | Platform | PASS | Jest suite | Carried from r2; iOS/Android component render checks pass, relevant files unchanged. |
| TC-10 | Verification | FAIL | `npm test -- --runInBand --watchman=false` | 174/181 pass; same seven Task 9 reminder tests fail. |
| TC-11 | Evidence | MANUAL | Simulator recordings | Captures exist; comparison to stills carried from r2, recordings unchanged. |
| TC-12 | Collection | PASS | Jest suite | Carried from r2; collection curated places assertion passes, relevant files unchanged. |
| TC-13 | Collection/filter | PASS | Jest suite | Carried from r2; collection filters and Back to Explore assertions pass. |
## Findings
- [build] TC-10 — Full Jest suite remains red: seven Task 9 reminder controls/recovery tests fail; 174/181 pass. Same failures as r2; Explore collection and City World map tests pass.
## Manual steps
1. Compare `qa-recordings/task-010-explore-default.mp4` with `design-refs/stills/explore-default.png` on iPhone 16e; note any remaining mismatch.
2. Compare `qa-recordings/task-010-explore-results.mp4` with `design-refs/stills/explore-results.png` on iPhone 16e; note any remaining mismatch.
3. Review the captures for the previously reported blue floating gear overlay obscuring the Explore title.
