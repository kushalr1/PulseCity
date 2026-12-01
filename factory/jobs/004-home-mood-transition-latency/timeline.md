Feature: Remove the remaining Home mood transition start/freeze delay

- 2026-11-26T10:41:48Z requirements r0 — job created
- 2026-11-26T10:55:54Z needs-human r1 — Cannot reproduce the reported Home mood delay on current worktree; fresh dev/minified tap recording needed before a regression test or code change.
- 2026-11-26T11:07:38Z build r1 — Fresh iPhone 16e recording supplied; Home transition appears to start with chip feedback, timing still needs frame-level check against 800 ms.
- 2026-11-26T11:15:01Z needs-human r1 — Current dev recording shows same-frame transition start and ~0.7–0.8 s settle; minified recording and automated cases remain unverified.
- 2026-11-26T11:17:54Z done r1 — Owner approved and accepted current recorded Home mood behavior; no source changes requested.
