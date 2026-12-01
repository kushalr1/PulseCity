Stack: react-native   Skills: none   Size: S   Risk: none
Reviews: code, tests   Design: none
Platform: simulator recordings required for visual timing, both themes, reduced-motion, Try Again and Skip; these checks are MANUAL.

## Review plan

1. Inspect the approved Task 7 decisions/specs and current Surprise Me implementation to define evidence-based checkpoints; do not change code.
2. Inspect `qa-recordings/03-surprise-me.mp4` and the Pass 9 full audit if present. Record timestamps for first/repeat search, lock, result, Try Again, and Skip. Separate app reloads or unrelated navigation from the flow.
3. Run the focused existing City World behavior test and the full test suite only if the focused test is green and test duration is practical. Record exact commands and results.
4. Compare available footage with the approved City/Winter and reduced-motion requirements. Mark missing footage MANUAL/unverified instead of inferring success.
5. Produce a review report with pass/difference/unverified per criterion, timestamped findings, and suggested follow-up scope. Leave source files unchanged.

## Stop condition

Stop after evidence review and test reporting. If any gap requires a new recording or a code fix, report the exact missing evidence or create a separate follow-up job; do not implement fixes in this review.
