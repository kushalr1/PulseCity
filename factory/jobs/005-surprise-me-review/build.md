# Surprise Me evidence review

**Decision: Partial pass; review-only.** No app code changed. Available footage demonstrates the City-theme flow and a repeat attempt, but does not prove exact timings, Skip behavior, Winter animation, reduced motion, or a same-frame comparison with the approved reference.

## Evidence inspected

- `qa-recordings/03-surprise-me.mp4` — 17.55 s, 1170×2532, 60 fps. Sampled at 1–4 fps for timestamped state inspection.
- `review-evidence/pass9-self-audit/final-self-audit.mov` — 111.995 s; inspected contact sheet for Surprise result and Try Again states.
- Approved behavior in `factory/jobs/005-surprise-me-review/requirements.md` and `docs/DESIGN.md` (Surprise Me section). The approved v2.3 reference clip itself and `motion-spec.json` were not present in the repo, so visual/timing comparison against the original cannot be completed.

## Findings by acceptance criterion

| Criterion | Result | Evidence / timestamp | Notes |
|---|---|---|---|
| First search → lock → result | **Unverified exact timing** | `qa-recordings/03-surprise-me.mp4` ~3.5–4.5 s: first visible Surprise search at ~3.5 s; result sheet starts appearing around ~4.25 s and is settled by ~4.5 s. | Recording does not show the tap instant or phase boundary, and route entrance may precede the first visible search frame. Cannot establish 1.50 s search + 0.45 s lock from this footage. |
| Repeat / Try Again | **Visual pass; exact timing unverified** | Same clip ~12–15.5 s: result card with Try again remains visible through ~13 s; search state returns around ~14 s; result card is visible again by ~15–15.5 s. `final-self-audit.mov` also shows result and Try Again. | Repeat loop is visible. Low-rate sampling and no button-press marker prevent precise 0.70 s + 0.45 s measurement. The same Kettle & Kulhad result may be picked again; this is valid random behavior, not a failure. |
| Skip | **Unverified** | `03-surprise-me.mp4` ~3.5–4.0 s shows the Skip control during search. | No evidence of tapping Skip or the immediate result it should trigger. Source handler cancels timers/search and reveals the result (`src/features/city-world/presentation/city-world-screen.tsx:286–293`), but source alone is not device proof. |
| City searchlight cone | **Visual pass, limited** | `03-surprise-me.mp4` ~3.5–4.0 s and ~14–14.5 s. | City search scene and cone are visible while searching. No approved reference clip was available for visual matching. |
| Winter snow swirl | **Unverified** | No Winter Surprise footage found in the reviewed recordings. | Renderer has a Winter snowfall path (`city-world-screen.tsx:593–597`, `624–639`), but no device evidence. |
| Reduced motion | **Unverified** | No reduced-motion Surprise recording found. | Logic selects 0 ms duration (`city-world-logic.ts:42–45`); screen calls `revealResult` immediately (`city-world-screen.tsx:251–254`). No device check. |
| Demo suggestion label / illustration / result controls | **Visual pass** | `03-surprise-me.mp4` ~4.25–4.5 s and ~15–15.5 s; `final-self-audit.mov` result frames. | Card visibly says “DEMO SUGGESTION · NOT A VERIFIED RECOMMENDATION”, shows the Kettle & Kulhad illustration, and exposes Save, Open details, and Try again. |
| Exclude health and real listings | **Automated pass for sampled test records; data-scope gap** | `tests/features/city-world.behavior.test.tsx:39–47`; selection code `city-world-logic.ts:24–30`. | Tests cover demo kind and five health categories. Current repository mock records are Gurugram, but candidate selection does not itself check `place.city === 'Gurugram'`; it relies on the caller's dataset staying city-scoped. Add an explicit city guard/test in a later implementation task if this invariant must hold independently of data source. |

The recording visibly shows a blue Expo development launcher over the lower-left scene. This is development UI, not part of the Surprise result design.

## Automated checks

- `npm test -- --runTestsByPath tests/features/city-world.behavior.test.tsx` — **PASS**, 1 suite / 9 tests.
- `npm test` — **PASS**, 21 suites / 131 tests.

Existing coverage verifies all 12 full-scene theme/mood registrations, health/real-place exclusion for representative mock records, first/repeat/reduced-motion duration values (1500/700/0 ms), and the shared mood provider. It does not test the 450 ms lock as a component timing, Skip tap outcome, Winter Surprise visuals, reduced-motion UI result, or city scoping.

## Manual gaps before acceptance

Capture one fresh simulator recording with tap instants visible or logged. Include: first run from button press through 1.50 s search, 0.45 s lock and result; tap Try Again and show 0.70 s search plus lock; tap Skip and show immediate result; repeat in Winter and show the swirling snow; repeat with iOS Reduce Motion enabled and show immediate result. Compare these against the approved v2.3 recording/spec asset, which was not available in this review workspace. No new recording was made during this read-only review.
