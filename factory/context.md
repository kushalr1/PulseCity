# Repo context
Written by `/factory init`. Agents read this instead of rescanning the repo. Only the orchestrator edits it.

- Repo: PulseCity (/Users/kushalsharma/Desktop/PulseCity)
- Project type: existing
- Stack profiles: react-native
- Language(s) / framework(s) and versions: TypeScript; Expo SDK 58, Expo Router, React Native 0.88, React 19.3, Reanimated 4.7.1, react-native-worklets 0.13, Skia, expo-image
- Entry point(s): src/app/_layout.tsx (Expo Router)
- Build: `npx expo export` (JS bundle); typecheck `npx tsc --noEmit`
- Test: `npm test` (Jest, `--runInBand --watchman=false`); last run passed 21 suites / 131 tests
- Run: `npx expo start -c`; Expo Go on iPhone 16e simulator
- Lint: `npm run lint` (`expo lint`); last run was blocked with `EPERM` writing `.expo/cache/eslint/` under current workspace permissions

## Verification notes

- Typecheck: `npx tsc --noEmit` passed on 2026-11-26.
- Build/export: `npx expo export` is the profile build command; not run during init.
- Lint exact blocked command: `npm run lint`; ESLint 9.39.5 could not open `/Users/kushalsharma/Desktop/PulseCity/.expo/cache/eslint/.cache_1eaiggd` (`EPERM`). Do not work around a blocked command; record as a pending user step.
- Platform checked: 2026-11-26 — Node v22.18.0; Expo CLI 58.1.21. Simulator UDID: `09AE1D69-2F61-48F0-8785-B7077E793360`.

## Conventions
- Feature folders: src/features/<feature>/{application,domain,presentation}; providers in src/providers
- Animations on the UI thread via Reanimated shared values/worklets
- Tests in tests/features/*.behavior.test.tsx; Reanimated mocked per file (include runOnUI)

## Stack skills (installed ones only)
- none

## Platform
- macOS with Xcode simulator; visual changes must be verified with `xcrun simctl io booted recordVideo` into qa-recordings/ (gitignored)

## Off limits
- Databases and git: as set in factory/policy.md (CLAUDE.md wins: never reset, clean, commit or push without asking).
- Never fabricate ratings, hours, prices, live events, addresses, availability or travel times; demo content stays labelled.
- Generated/build output: dist/, node_modules/ — never hand-edit.
- Read docs/HANDOFF.md, docs/DESIGN.md, docs/TASKS.md, docs/DECISIONS.md, docs/specs/ for product rules.
