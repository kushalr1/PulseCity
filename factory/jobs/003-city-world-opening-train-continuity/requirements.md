# Requirements — City World opening/train continuity

## Problem

The latest implementation changed City World opening from the previous preview transition overlay to a native full-screen slide with an independently preloaded full scene. The user requires the approved v2.3 behavior: the Home preview’s moving train/scene motion remains visibly in transition while City World slides up, without a dark or blank handoff.

## Acceptance criteria

- **AC-1:** Opening City World visibly preserves the moving-train/scene transition from the Home preview into the full-screen scene, matching the approved v2.3 reference closely.
- **AC-2:** No dark or blank handoff frame appears between the Home preview and full City World.
- **AC-3:** City World still opens with the approved slide-up and closes with the approved slide-down.
- **AC-4:** Closing City World returns Home to its previous scroll position.
- **AC-5:** The change does not regress Home or City World mood transitions.
- **AC-6:** Automated checks and an iPhone 16e simulator recording provide evidence; do not claim visual acceptance without reviewing the recording.

## Scope

Limit changes to the Home-to-City-World opening handoff, relevant scene animation/preload state, focused tests, and task/handoff notes if the implementation status changes. Preserve the existing dirty worktree and current branch.

## Out of scope

Surprise Me, general City World mood retargeting, Map, Events/Profile, backend work, broader redesign, and repository cleanup or Git history operations.

## Assumptions and open questions

- The approved reference and supplied Pass 3–9 specifications in `docs/specs/` are authoritative; preserve current native slide navigation unless recording comparison proves it conflicts with the required train continuity.
- The train’s animation phase should continue across the opening handoff where feasible, rather than restarting at a visibly different position.
- Simulator UDID supplied by intake is the intended target. If unavailable, record the exact blocked simulator command and leave visual acceptance manual.
- No blocking product question identified.
