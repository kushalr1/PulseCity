# Requirements — Task 8: Map and camera behavior

## Goal

Replace the Map placeholder with approved Gurugram map discovery. Preserve current product data rules and navigation behavior. This step covers requirements and planning only; implementation waits for owner review.

## Functional requirements

1. Render the map with `react-native-maps`, OSM `UrlTile`, and visible “© OpenStreetMap contributors” attribution. Do not prefetch or cache tiles offline.
2. Support Gurugram demo markers under existing real/fictional listing rules. Do not render hospital pins: the six verified hospitals have no supplied coordinates and remain list/search-only.
3. Let users pan freely. Do not snap the camera back to Sector 29.
4. Show “Search this area” only after a user pan. Category changes must not move the camera.
5. Preserve camera state when switching tabs. Do not rerender the map or move the camera during pan or pinch gestures.
6. Keep pinch zoom enabled. Ensure the sheet does not block map gestures.
7. Fit a radius with a deterministic zoom rule, clamped to zoom levels 10–16. Open in Map uses zoom 16 for landmarks and zoom 14 for areas.
8. For real landmarks, hand off directions to Apple Maps on iOS and Google Maps when available on Android, using the supplied `directionsQuery`. Fictional listings show the approved no-real-address message and do not start directions.

## Quality and platform requirements

- Automated coverage focuses on pure zoom logic: radius fit, clamping, and fixed Open in Map zoom values.
- Manual acceptance for this job is required on physical iPhone for OSM tiles/attribution, gestures, camera persistence, sheet interaction, markers, and directions handoff. Android verification is a later follow-up and does not block this job.
- Keep cross-platform implementation in scope, including Google Maps directions behavior on Android when available. Record Android verification as a separate follow-up.
- Preserve existing dirty work. Do not fabricate coordinates or add offline tile caching/prefetching.

## Out of scope

- Any app, implementation, or test-file changes before owner review.
- Adding hospital coordinates or hospital map pins.
- Tile prefetching or offline tile storage.
- Changes to unrelated tabs or product flows beyond shared navigation/state needed for approved Map behavior.
