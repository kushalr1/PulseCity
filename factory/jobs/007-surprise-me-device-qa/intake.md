# Intake — Surprise Me device QA

- **Target:** Task 7 Surprise Me flow on real iPhone, current build, approved v2.3 video/spec, and saved current evidence.
- **Expected:** Verify first search (1.50 s) + lock (0.45 s) + result; Try Again search (0.70 s) + lock; Skip immediate result; City searchlight; Winter snow swirl; reduced-motion immediate result; demo label and valid Gurugram demo result.
- **Checks:** Inspect fresh tap-marked device recording and relevant existing tests. Report timestamped pass/difference/unverified results. No source changes.
- **Off-limits:** Read-only QA; preserve dirty tree. No reset, clean, commit, push, stash, branch changes, or app-code edits.
