# Round 1 — Surprise Me QA review

## TOTALS

- PASS: 6
- FAIL: 0
- BLOCKED: 0
- MANUAL: 6
- Cases reviewed: 12

## Evidence reviewed

- Focused automated test: `npm test -- --runInBand tests/features/city-world.behavior.test.tsx` — **1 suite passed, 12 tests passed**.
- Physical iPhone clip, recorded before Reduce Motion was turned off: `/Users/kushalsharma/Downloads/WhatsApp Video 2026-11-26 at 17.50.17.mp4` (79.875 s, 384×848, 60 fps).
- Physical iPhone clip, recorded after Reduce Motion was turned on: `/Users/kushalsharma/Downloads/WhatsApp Video 2026-11-26 at 17.50.23.mp4` (38.143 s, 384×848, 60 fps).
- Existing supplementary simulator clip: `qa-recordings/03-surprise-me.mp4` (17.55 s, 1170×2532, 60 fps). Not accepted as physical-device proof.
- Motion spec available: `assets/images/scene/v2/motion-spec.json`. Approved v2.3 Surprise Me reference video is not present in the reviewed repo/evidence.
- Both WhatsApp clips show screen-recorded app states without visible tap markers. Their encoded video timestamps identify frames, but do not establish precise tap instants or phase boundaries. Timing conclusions below remain unverified.

## Per-case results

| Case | Result | Evidence and notes |
|---|---|---|
| TC-1 | **PASS** | Focused test suite passed. Candidate tests cover demo-only records, Gurugram filtering, health-category and landmark exclusions, mood filtering, and out-of-city rejection. Source: `src/features/city-world/application/city-world-logic.ts`; test: `tests/features/city-world.behavior.test.tsx`. |
| TC-2 | **PASS** | Same focused suite asserts first search 1500 ms, repeat search 700 ms, and reduced-motion search 0 ms. These are pure-logic assertions, not device timing evidence. Lock duration 450 ms is specified in `docs/DESIGN.md` and motion spec; focused test does not assert lock duration. |
| TC-3 | **MANUAL** | Clip 1 shows first City search around 00:10.25–00:13.1. No visible tap mark or distinct lock boundary; cannot measure 1.50 s + 0.45 s from tap. Existing handoff’s ≈1.7 s simulator estimate is not fresh iPhone evidence and does not verify exact timing. |
| TC-4 | **MANUAL** | Clip 1 shows repeat search/result around 00:17–00:18.5. No tap markers or reliable phase boundaries; 0.70 s + 0.45 s repeat timing and absence of pause/blank frame cannot be signed off precisely. Handoff’s ≈1.12 s estimate is simulator-only. |
| TC-5 | **MANUAL** | Clip 1 visibly shows Skip during a search before the result. Tap instant is not visible, so immediate response cannot be measured. Skip during lock is not established. |
| TC-6 | **PASS** | Clip 1, around 00:10.25–00:13.1: City search displays the searchlight cone, followed by a populated result card. No blank/error frame is apparent in the sampled transition. Timing remains unverified under TC-3. |
| TC-7 | **MANUAL** | Clip 2 shows City World/result around 00:33–00:35. It does not clearly show swirling snowflakes during a Winter Surprise search, nor enough of a Winter result transition to assess cleanly. |
| TC-8 | **MANUAL** | Clip 2 follows Reduce Motion being turned on and shows City World/result around 00:33–00:35. No tap marker or exact start is visible; cannot prove immediate result or absence of animation. Automated duration assertion is supplementary only. |
| TC-9 | **PASS** | Clip results include Kettle & Kulhad (Cafés), Clay & Chai Studio (Things to do), Low Tide Listening Room (Things to do), and Pinwheel Game Café (Cafés), with Gurugram neighborhood labels. Matching records in `src/data/mock-place-repository.ts` are demo records; candidate helper requires `kind === 'demo'`, `city === 'Gurugram'`, and excludes health categories. Candidate tests passed. |
| TC-10 | **PASS** | Both physical clips show result cards with “DEMO SUGGESTION — NOT A VERIFIED RECOMMENDATION” and illustrations matching visible place names/cards. Clip 1 around 00:13 onward and 00:18 onward; clip 2 around 00:33–00:35 (approximate). |
| TC-11 | **MANUAL** | Motion spec exists at `assets/images/scene/v2/motion-spec.json`; it describes City cone, Winter effects, skip and reduced-motion behavior. The supplied WhatsApp videos are current behavior recordings, not an identified approved v2.3 reference. Direct approved-reference comparison remains open; do not infer approval from the spec or simulator clip. |
| TC-12 | **PASS** | No app source or test files were changed during review. Initial dirty tree was preserved. Only this review report was added; no reset, clean, commit, push, stash, or branch change. |

## Follow-up

Capture tap-marked physical-iPhone footage with visible first-run/repeat search and lock boundaries; include Skip during search and lock, a Winter Surprise search/result, and Reduce Motion start/result. Supply approved v2.3 reference footage for direct comparison. Keep timestamps tied to tap and phase-boundary evidence; do not promote approximate clip ranges to duration measurements.
