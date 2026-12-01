# Intake
- Target: Home → Place Details route push (expo-router stack in src/app/_layout.tsx; see factory/codemap.md).
- Problem (simulator-recorded, qa-recordings/04-place-detail-push-back.mp4): push is an instant one-frame cut; back already slides right ~150 ms with Home position preserved.
- Expected: push slides in from the right over 150–200 ms (docs/specs PASS3-FIX-SPEC). Back unchanged.
- Out of scope: tab bar visibility on detail (separate item).
- Tests: `npm test`, `npx tsc --noEmit`, `npm run lint`; visual proof via `xcrun simctl io booted recordVideo` into qa-recordings/05-place-detail-push-fixed.mp4 (Expo Go, iPhone 16e sim, Metro on :8081).
- Off limits: no git writes; CLAUDE.md rules.
