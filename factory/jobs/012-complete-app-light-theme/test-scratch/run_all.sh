#!/usr/bin/env bash
set -euo pipefail
repo_root="$(git rev-parse --show-toplevel)"
cd "$repo_root"
log_dir="factory/jobs/012-complete-app-light-theme/test-scratch"

npm test -- --runInBand --watchman=false > "$log_dir/jest.log" 2>&1
printf 'TC-06 PASS %s\n' "$(rg '^Test Suites:|^Tests:' "$log_dir/jest.log" | tr '\n' ';' | sed 's/;$/ /')"
npx tsc --noEmit > "$log_dir/tsc.log" 2>&1
npm run lint > "$log_dir/lint.log" 2>&1
npx expo export > "$log_dir/export.log" 2>&1
printf 'TC-07 PASS TypeScript, lint and Expo export succeeded\n'
if git diff --name-only | rg -q '\.(png|jpe?g|webp|svg|gif)$|(^|/)(assets|illustrations)/'; then
  printf 'TC-08 FAIL illustration/art asset paths changed\n'
  exit 1
fi
printf 'TC-08 PASS no tracked image or illustration asset paths changed\n'
printf 'TC-01 MANUAL representative route visuals; see review-tests.md\n'
printf 'TC-02 MANUAL place detail visual; see review-tests.md\n'
printf 'TC-03 MANUAL event detail visual; see review-tests.md\n'
printf 'TC-04 MANUAL scene art and controls; see review-tests.md\n'
printf 'TC-05 MANUAL map style and sheets; see review-tests.md\n'
