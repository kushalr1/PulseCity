# Test cases — Surprise Me real-device QA

| ID | Perspective | Case | Expected | Mode |
|---|---|---|---|---|
| TC-1 | Automated | Run existing candidate-selection tests with demo, real, health, and out-of-city records where covered. | Only eligible Gurugram demo places can be returned; exclusions remain excluded. | Automated; supplementary |
| TC-2 | Automated | Run existing Surprise Me timing tests for first run, repeat, and reduced motion. | Search durations are 1500 ms first run, 700 ms repeat, 0 ms reduced motion; lock is 450 ms where asserted. | Automated; supplementary |
| TC-3 | Device timing | On physical iPhone, tap Surprise Me on first run; record search and lock boundaries. | Search is 1.50 s, lock is 0.45 s, then result; timestamps expose each boundary. | Manual recording required |
| TC-4 | Device interaction | Tap Try Again from result. | Repeat search is 0.70 s, lock is 0.45 s, then a valid result appears. | Manual recording required |
| TC-5 | Device interaction | Tap Skip during search, then repeat with Skip during lock if possible. | Result appears immediately after each Skip tap. | Manual recording required |
| TC-6 | Device visual | Run Surprise Me with City theme. | Searchlight cone animates during search; result transition has no blank/error frame. | Manual recording required |
| TC-7 | Device visual | Run Surprise Me with Winter theme. | Snowflakes swirl during search; result transition has no blank/error frame. | Manual recording required |
| TC-8 | Accessibility | Enable iOS Reduce Motion, then run Surprise Me. | Result appears immediately; search/lock animation does not play. | Manual recording required |
| TC-9 | Data integrity | Inspect the resulting place name and its record/category/city in current app data. | It is a Gurugram demo record; never a health category, pharmacy, real landmark, or ineligible record. | Manual evidence plus source/data inspection |
| TC-10 | Content | Inspect result card and available place illustration. | Card says it is a demo suggestion and uses the matching place illustration. | Manual recording required |
| TC-11 | Reference comparison | Compare each captured state and timing with approved v2.3 Surprise Me clip and motion spec. | Record PASS/DIFFERENCE with timestamps; if reference is unavailable, record UNVERIFIED and identify missing file. | Manual; reference-dependent |
| TC-12 | Scope integrity | Check working tree before and after QA. | No app-code or test edits; no reset, clean, commit, push, stash, or branch change. | Repository check |
