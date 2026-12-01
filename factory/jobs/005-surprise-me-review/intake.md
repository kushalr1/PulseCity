# Intake — Surprise Me review

- **Target:** Task 7 Surprise Me flow in the current Expo app and its approved v2.3 recordings/specs in `docs/specs/` and `review-evidence/`.
- **Expected:** Review the full sequence against approved behavior: search sweep (1.5 s first run, 0.7 s repeat), lock (0.45 s), result card, Try Again, and Skip. Check City World searchlight vs Winter snow swirl, reduced-motion behavior, demo-suggestion labeling, and exclusion of health categories. Record each observed difference with a recording timestamp.
- **Checks:** Inspect the latest simulator recording and approved references. Run relevant existing automated tests if available. Capture a fresh simulator recording only if the supplied evidence cannot show required controls or timing.
- **Scope:** Read-only review. Do not change app code. Preserve the existing dirty tree; no reset, clean, commit, push, stash, or branch changes.
