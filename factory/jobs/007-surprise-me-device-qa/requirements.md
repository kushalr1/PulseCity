# Requirements — Surprise Me real-device QA

## Problem

Task 7 has a Surprise Me implementation, automated logic coverage, and saved simulator footage. Earlier review did not verify exact phase timing, Skip, Winter animation, reduced-motion behavior, or direct comparison with approved v2.3 footage. This job gathers missing acceptance evidence on a physical iPhone. It does not change app code.

## Acceptance criteria

- **AC-1 — First run:** From a fresh Surprise Me run, capture 1.50 s search, 0.45 s lock, then result. Measure from visible tap to each phase boundary; report timestamps and observed durations.
- **AC-2 — Repeat:** Tap **Try Again**. Capture 0.70 s search, 0.45 s lock, then result, with no unintended pause or blank frame.
- **AC-3 — Skip:** Tap during search or lock. Result appears immediately, without waiting for remaining animation time.
- **AC-4 — City and Winter:** City uses the searchlight cone. Winter uses swirling snowflakes. Both reach the same result state cleanly.
- **AC-5 — Reduced motion:** With iOS Reduce Motion enabled, tapping Surprise Me skips animation and shows the result immediately.
- **AC-6 — Result integrity:** Result is labelled as a demo suggestion and uses a valid Gurugram demo place. It never selects a hospital, clinic, lab, pet clinic, pharmacy, real landmark, or other ineligible record.
- **AC-7 — Comparison and report:** Compare captured flow with approved v2.3 reference and Task 7 asset/motion specifications. Record PASS, DIFFERENCE, or UNVERIFIED for each criterion, with recording timestamps and evidence paths. Do not infer a visual pass from code or simulator footage.
- **AC-8 — Scope and preservation:** Read-only QA. Do not edit app source, or reset, clean, commit, push, stash, or change branches. Preserve dirty tree.

## Evidence classification

- **Physical-iPhone recording required:** AC-1 through AC-6 visual and interaction acceptance. Project acceptance requires final animated-scene sign-off on a real iPhone. Simulator footage and unit tests cannot prove native device animation, Reduce Motion behavior, tap timing, or visual rendering.
- **Automated evidence:** Run existing focused candidate/timing tests if available. These can prove pure selection and duration logic only; they cannot satisfy visual acceptance.
- **Reference dependency:** Direct visual comparison requires approved v2.3 Surprise Me reference footage and the supplied `motion-spec.json`. If either is absent from the repository or provided evidence, mark direct comparison UNVERIFIED and name the missing item. Do not reconstruct approval from screenshots or current code.

## Out of scope

Code fixes, new tests, scene or illustration changes, Task 8 map checks, and acceptance of other Task 7 flows.

## Assumptions

- Current build is installed and launches on the user's physical iPhone.
- A tap-marked recording can expose tap instants and phase boundaries, either with visible touch indicators or an accompanying timestamp log.
- Existing saved clips are supporting evidence only; fresh real-device evidence takes precedence.
