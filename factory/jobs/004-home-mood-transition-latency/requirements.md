# Requirements — Home mood transition latency

## Problem

Home mood changes must begin visually with the chip feedback, but recorded evidence from prior work reports pauses between the tap and the scene/window-light transition. The root cause is not confirmed and must be measured in the current dirty worktree before changing code.

## Acceptance criteria

- **AC-1:** On Home, the visible scene and window-light change starts no later than one rendered frame after mood-chip feedback when the surface is visible and required assets are ready.
- **AC-2:** Each mood transition follows one shared eased progress for approximately 800 ms with `easeInOutCubic`; windows change progressively with the scene.
- **AC-3:** No visible freeze, flash, or jump occurs during ordinary or rapid successive mood changes.
- **AC-4:** Home and City World continue to use shared mood state; existing City World open/close behavior is unchanged.
- **AC-5:** Reduced-motion behavior remains immediate and does not start a timed transition.
- **AC-6:** Automated checks pass, and simulator recordings document the current behavior and the result. Do not claim visual acceptance without inspecting the recording.

## Scope

Investigate and, if reproduced, fix Home mood-transition start/freeze latency. Likely touchpoints are the shared mood provider, Home screen mood selection, scene layers/opacity, and focused tests. Add focused test coverage before implementation changes.

## Out of scope

City World opening/closing, Surprise Me, Map, Events/Profile, backend, broad visual redesign, unrelated cleanup, and Git history operations.

## Assumptions and open questions

- The approved Pass 3/5/6/9 specs in `docs/specs/` are authoritative: immediate visible start, one 800 ms `easeInOutCubic` progress, progressive window lights, and reduced-motion support.
- Prior reports are evidence to reproduce, not proof of the current root cause. Capture timing in both development and minified/no-dev mode when available.
- The supplied iPhone 16e simulator is intended for manual visual verification. No blocking product question identified.
