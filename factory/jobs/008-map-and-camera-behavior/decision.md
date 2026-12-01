ESCALATE
## Reason
Round 2 reports all 18 cases passing, with automated checks and iPhone evidence; no FAIL or BLOCKED cases remain. `report.md` now matches that review.
The changed-file inventory still differs from the worktree. Preserved unrelated dirty paths explain much of the difference, but the required Factory check flags it, so approval cannot proceed.

## Per criterion
- AC-1 → met — Map uses OSM `UrlTile` with visible attribution; iPhone recording shows tiles and attribution.
- AC-2 → met — Hospital records have no coordinates and are excluded from markers; source and hospital-data tests support this.
- AC-3 → met — Native map permits free pan without Sector 29 snapback; iPhone recording shows changed viewports.
- AC-4 → met — Category recording shows unchanged viewport; post-pan “Search this area” appears only after viewport movement.
- AC-5 → met — iPhone tab-return clip shows Map → Home → Map with same viewport and zoom.
- AC-6 → met — Pinch clip shows zooming; owner separately confirms map gestures work outside the place sheet.
- AC-7 → met — Pure tests cover deterministic radius fitting and clamps; landmark/area zoom helpers return 16/14 and are used by Map.
- AC-8 → met — Fictional listing shows no-address copy without directions; owner confirms Apple Maps handoff for Sector 29 Market and Leisure Valley Park.

## Escalation triggers
- Plan risk is not `none`: no.
- Database, auth/authorization, payments, installers/update packages, or sync touched: no.
- Any test case FAIL or BLOCKED: no.
- Build changed-file list matches worktree status: no — dirty worktree contains additional paths outside the Task 8 inventory.
- Build or test command appears under `Pending user steps`: no — build.md records completed checks; report.md lists no pending user steps for current iPhone acceptance.
- Acceptance criterion not demonstrably met or unexplained plan/design departure: no known implementation gap; remaining evidence limits are listed below.

## Manual verification still owed
- Measure rendered zoom appearance for a landmark and an area; clips do not independently show exact levels.
- Test directions query for other real landmarks; only Sector 29 Market and Leisure Valley Park are owner-confirmed.
- Android verification is deferred by owner decision and does not block current iPhone acceptance.
