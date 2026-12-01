# Feedback 2 (user chose rework after ESCALATE)
1. Add a dev-only test hook (e.g. a hidden QA trigger or deep link, __DEV__/QA-flag gated, removed or inert in prod) that fires mood changes on a timed script: A→B then C at ~400 ms (e≈0.5), and 3+ taps 150 ms apart. So the orchestrator can record a true mid-fade retarget and rapid taps.
2. Remove the dev-build stall: the React commit after tap must not freeze the UI-thread fade for multiple frames (find what blocks — e.g. heavy re-render/Skia work on commit — and defer or shrink it).
3. Address the reviewer's possible 1-frame jump on rapid taps.
4. AC-1 target stays as measured in feedback-1.md (fade start same frame; first visible change governed by the easing curve).
