# Plan — Surprise Me real-device QA

Stack: react-native  Skills: none  Size: S  Risk: none
Reviews: code, tests  Design: none
Platform: physical iPhone recording required for visual acceptance; focused automated tests are supplementary.

## Review plan

1. Read this job's intake, Task 7 requirements, `docs/DESIGN.md`, `docs/TASKS.md`, Surprise Me sections in `docs/HANDOFF.md`, and available Pass 3–9 references. Inventory approved reference clips/specs, current recordings, and focused tests. Keep requirements distinct from user-provided reference material.
2. Inspect the saved Surprise Me clip and relevant Pass 9 footage. Note only states that are clearly visible; do not use simulator footage as real-device acceptance.
3. Inspect current implementation and run focused existing tests for candidate selection and phase durations. Record exact commands and results. Do not modify code or tests.
4. Capture one fresh physical-iPhone recording with visible taps/timestamps. Cover fresh first run; Try Again; Skip during search and, if practical, lock; City and Winter; reduced motion enabled. Keep each flow unscrolled and include enough context to identify theme, selected result, and demo label.
5. Compare each requirement with available approved v2.3 footage and motion specification. Timestamp every observation. Mark missing reference or evidence UNVERIFIED rather than infer a pass.
6. Write a read-only QA report with requirement-by-requirement PASS, DIFFERENCE, or UNVERIFIED results; evidence paths; timestamps; tests run; and any concrete follow-up job needed. Preserve all existing dirty work.

## Recording classification

The physical iPhone recording is required for AC-1 through AC-6 because app acceptance explicitly reserves animated-scene sign-off for a real iPhone. Simulator recordings may help isolate differences but cannot close those criteria. Pure candidate and duration tests provide supplementary automated evidence only.

## Stop condition

Stop after evidence review and report. If no physical-iPhone recording is available, document the exact missing clips/checks and leave them UNVERIFIED. Do not implement fixes or claim device results not personally inspected.
