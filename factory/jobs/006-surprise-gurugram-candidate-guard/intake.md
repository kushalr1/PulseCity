# Intake — Gurugram-only Surprise Me candidate guard

- **Target:** `src/features/city-world/application/city-world-logic.ts` and its focused City World behavior tests.
- **Expected:** Surprise Me can select only valid Gurugram demo records. It must keep excluding pharmacies, hospitals, clinics, diagnostic labs, pet clinics, and real places, while preserving mood matching and result behavior.
- **Checks:** `npm test -- --runTestsByPath tests/features/city-world.behavior.test.tsx`, then `npm test`.
- **Off-limits:** No UI or unrelated flow changes. Preserve existing dirty tree; do not reset, clean, commit, push, stash, or change branches.
- **Authorization:** Owner explicitly said “start the fix” after review 005 identified missing city enforcement.
