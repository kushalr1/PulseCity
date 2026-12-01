# Requirements — Surprise Me review

## Problem

Task 7 has an existing Surprise Me implementation and saved simulator evidence, but the latest known audit found timing and label differences. Review current evidence against the approved v2.3 behavior before deciding on any later fix.

## Acceptance criteria

- **AC-1:** First run shows a 1.5 s search phase, then a 0.45 s lock phase, then the result. Repeat run uses 0.7 s search and 0.45 s lock.
- **AC-2:** City theme uses the searchlight cone; Winter theme uses swirling snowflakes. Reduced motion skips animation and shows result immediately.
- **AC-3:** Result is clearly a demo suggestion, uses the correct illustration, and supports Try Again and Skip as shown in the approved flow.
- **AC-4:** Candidate selection excludes pharmacies, hospitals, clinics, diagnostic labs, pet clinics, and real landmarks; only valid Gurugram demo records can appear.
- **AC-5:** Review report lists each observed difference with recording timestamp and evidence source. Review makes no app-code changes.

## Out of scope

Implementing fixes, changing assets or Surprise Me product behavior, and reviewing unrelated City World flows.

## Assumptions and open questions

- The saved `qa-recordings/03-surprise-me.mp4` and `review-evidence/pass9-self-audit/final-self-audit.mov` are current-build evidence; verify availability and inspect before relying on them.
- If recordings do not show a required state, mark that check unverified and ask for a fresh simulator recording. Do not infer a pass from source code alone.
- Existing tests may prove candidate/timing logic but cannot prove animation quality or visual match.
