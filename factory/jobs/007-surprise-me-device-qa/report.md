# 007-surprise-me-device-qa — Surprise Me real-device review

Stage · Size S · Stack react-native · Skills none · Risk none · Decision needs-human: device evidence leaves six checks unverified

## What was reviewed

Read-only review of two physical-iPhone screen recordings, current Surprise Me logic, motion specification, saved simulator evidence, and focused tests. No app code or tests changed. The supplied clips show City search animation, demo result cards, repeated results, and a short flow after Reduce Motion was turned on.

The review found **no confirmed visual failure** in the supplied footage. Exact timing and several acceptance checks remain unverified because the recordings do not show tap instants or lock boundaries. The approved v2.3 reference video is not present in the repository.

## Verdicts

| Round | security | ux | ui | code | tests |
|---|---|---|---|---|---|
| 1 | N/A | N/A | N/A | CHANGES | CHANGES |

## Tests

12 total — 6 PASS · 0 FAIL · 0 BLOCKED · 6 MANUAL

| ID | Perspective | Status | Evidence / note |
|---|---|---|---|
| TC-1 | Automated | PASS | Focused test suite passed. Candidate tests cover demo-only records, Gurugram filtering, health-category and landmark exclusions, mood filtering, and out-of-city rejection. Source: `src/features/city-world/application/city-world-logic.ts`; test: `tests/features/city-world.behavior.test.tsx`. |
| TC-2 | Automated | PASS | Same focused suite asserts first search 1500 ms, repeat search 700 ms, and reduced-motion search 0 ms. These are pure-logic assertions, not device timing evidence. Lock duration 450 ms is specified in `docs/DESIGN.md` and motion spec; focused test does not assert lock duration. |
| TC-3 | Device timing | MANUAL | Clip 1 shows first City search around 00:10.25–00:13.1. No visible tap mark or distinct lock boundary; cannot measure 1.50 s + 0.45 s from tap. Existing handoff’s ≈1.7 s simulator estimate is not fresh iPhone evidence and does not verify exact timing. |
| TC-4 | Device interaction | MANUAL | Clip 1 shows repeat search/result around 00:17–00:18.5. No tap markers or reliable phase boundaries; 0.70 s + 0.45 s repeat timing and absence of pause/blank frame cannot be signed off precisely. Handoff’s ≈1.12 s estimate is simulator-only. |
| TC-5 | Device interaction | MANUAL | Clip 1 visibly shows Skip during a search before the result. Tap instant is not visible, so immediate response cannot be measured. Skip during lock is not established. |
| TC-6 | Device visual | PASS | Clip 1, around 00:10.25–00:13.1: City search displays the searchlight cone, followed by a populated result card. No blank/error frame is apparent in the sampled transition. Timing remains unverified under TC-3. |
| TC-7 | Device visual | MANUAL | Clip 2 shows City World/result around 00:33–00:35. It does not clearly show swirling snowflakes during a Winter Surprise search, nor enough of a Winter result transition to assess cleanly. |
| TC-8 | Accessibility | MANUAL | Clip 2 follows Reduce Motion being turned on and shows City World/result around 00:33–00:35. No tap marker or exact start is visible; cannot prove immediate result or absence of animation. Automated duration assertion is supplementary only. |
| TC-9 | Data integrity | PASS | Clip results include Kettle & Kulhad (Cafés), Clay & Chai Studio (Things to do), Low Tide Listening Room (Things to do), and Pinwheel Game Café (Cafés), with Gurugram neighborhood labels. Matching records in `src/data/mock-place-repository.ts` are demo records; candidate helper requires `kind === 'demo'`, `city === 'Gurugram'`, and excludes health categories. Candidate tests passed. |
| TC-10 | Content | PASS | Both physical clips show result cards with “DEMO SUGGESTION — NOT A VERIFIED RECOMMENDATION” and illustrations matching visible place names/cards. Clip 1 around 00:13 onward and 00:18 onward; clip 2 around 00:33–00:35 (approximate). |
| TC-11 | Reference comparison | MANUAL | Motion spec exists at `assets/images/scene/v2/motion-spec.json`; it describes City cone, Winter effects, skip and reduced-motion behavior. The supplied WhatsApp videos are current behavior recordings, not an identified approved v2.3 reference. Direct approved-reference comparison remains open; do not infer approval from the spec or simulator clip. |
| TC-12 | Scope integrity | PASS | No app source or test files were changed during review. Initial dirty tree was preserved. Only this review report was added; no reset, clean, commit, push, stash, or branch change. |

## Manual steps

1. Record a fresh physical-iPhone first run. Show the Surprise Me tap, the 1.50 s search, the 0.45 s lock, and the result. Add a visible tap marker or say “tap now” aloud.
2. Tap **Try Again** in the recording. Show the 0.70 s repeat search, 0.45 s lock, and result.
3. Tap **Skip** once during search and once during lock. Show each tap and the immediate result.
4. With Reduce Motion off, select Winter Wonderland and record Surprise Me through the snowflake swirl and result.
5. With Reduce Motion on, record a fresh Surprise Me tap through the immediate result. Keep the tap visible or speak its time.
6. Provide the approved v2.3 Surprise Me reference clip for direct visual comparison.

## Pending user steps

Provide the tap-marked physical-iPhone evidence listed above and the approved v2.3 reference clip. Current code has the expected 1500 ms / 700 ms search durations, 450 ms lock, immediate Skip path, and reduced-motion immediate reveal; device timing is not proven by the clips.

## Changed files

Only Factory QA files under `factory/jobs/007-surprise-me-device-qa/` were added or updated. No app source or test files changed. Existing dirty tree preserved. No reset, clean, commit, push, stash, or branch change.

## Suggested commit message

No app change; no commit suggested.

## Open items

- Clip 1: `WhatsApp Video 2026-11-26 at 17.50.17.mp4`, 79.875 s, 60 fps. Owner says it precedes Reduce Motion being turned off. City search cone and populated demo results are visible; first search appears around 00:10.25–00:13.1, repeat around 00:17–00:18.5. These are frame windows, not tap-to-result measurements.
- Clip 2: `WhatsApp Video 2026-11-26 at 17.50.23.mp4`, 38.143 s, 60 fps. Owner says it follows Reduce Motion being turned on. Result cards appear around 00:33–00:35 without a clearly visible search/lock sequence; this supports the reduced-motion path but does not prove immediate timing.
- The motion specification is available at `assets/images/scene/v2/motion-spec.json`. The approved v2.3 reference video is unavailable here, so direct comparison remains open.
- Focused command: `npm test -- --runTestsByPath tests/features/city-world.behavior.test.tsx` — 1 suite passed, 12 tests passed.

Logs: `factory/jobs/007-surprise-me-device-qa/logs/` · timeline: `factory/jobs/007-surprise-me-device-qa/timeline.md`
