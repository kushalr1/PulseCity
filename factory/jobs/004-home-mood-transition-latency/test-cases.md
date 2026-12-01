# Test cases — Home mood transition latency

| ID | Perspective | Case | Expected | Mode |
|---|---|---|---|---|
| TC-1 | Unit | Begin a Home mood transition with a visible surface. | Shared progress starts at the tap and uses 800 ms `easeInOutCubic`; no delayed activation state. | Automated |
| TC-2 | Unit | Interpolate scene opacity and window-light palette over one transition. | Scene and lights follow the same progress; light density changes progressively. | Automated |
| TC-3 | Component | Tap a different Home mood chip. | Selected mood updates on the approved interaction; visible scene transition starts within one frame of chip feedback. | Automated |
| TC-4 | Edge | Retarget to another mood midway through an active transition. | The visual blend continues from the currently shown frame without a jump or flash; latest mood wins. | Automated |
| TC-5 | Edge | Rapidly select several moods while the Home panel is visible. | No frozen interval, full-opacity pop, or discontinuous window-light change. | Automated |
| TC-6 | Accessibility | Enable reduced motion and change mood. | Mood/scene updates immediately without a timed animation. | Automated |
| TC-7 | Regression | Change mood on Home, then open City World and inspect shared mood state. | City World reflects the selected mood; confirmed route open/close behavior remains unchanged. | Automated |
| TC-8 | Visual | Record a Home mood change in development mode and inspect chip-to-scene timing. | Visible change begins within one frame; scene and lights complete smoothly in about 800 ms. | Manual |
| TC-9 | Visual | Repeat in `--no-dev --minify` if available, including a rapid retarget. | No freeze/jump in the production-style bundle; differences from dev are documented. | Manual |
| TC-10 | Repository | Run `npm test`, `npx tsc --noEmit`, and `npm run lint`. | All pass, or exact failures/blockers are reported without claiming success. | Automated |
