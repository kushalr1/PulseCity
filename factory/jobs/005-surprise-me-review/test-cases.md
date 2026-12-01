# Test cases — Surprise Me review

| ID | Perspective | Case | Expected | Mode |
|---|---|---|---|---|
| TC-1 | Automated | Run existing candidate-selection tests across representative records. | No health category or real landmark can be selected; only demo candidates are returned. | Automated |
| TC-2 | Automated | Run existing timing logic tests for first run, repeat, and reduced motion. | Search duration is 1500 ms first, 700 ms repeat, and 0 ms under reduced motion; lock is 450 ms if covered by current tests. | Automated |
| TC-3 | Visual timing | Inspect first-run search and lock in current recording. | Search lasts about 1.5 s, lock about 0.45 s, with no missing phase or pause. | Manual |
| TC-4 | Interaction | Inspect result, Try Again, and Skip actions. | Result is labelled as a demo suggestion; Try Again repeats selection sequence; Skip reveals result immediately. | Manual |
| TC-5 | Theme | Inspect City and Winter animation. | City uses searchlight cone; Winter uses swirling snowflakes; result flow and layout remain correct. | Manual |
| TC-6 | Accessibility | Inspect reduced-motion result. | Animation is skipped and result appears immediately. | Manual |
| TC-7 | Evidence | Compare each visible state with approved reference and log timestamps. | Each criterion has PASS, DIFFERENCE, or UNVERIFIED status tied to a clip timestamp. | Manual |
