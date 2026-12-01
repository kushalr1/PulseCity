#!/bin/sh
# Re-runnable: maps jest tests to TCs. Run from repo root.
cd "$(git rev-parse --show-toplevel)"
t(){ id=$1; pat=$2; shift 2; if npx jest --runInBand --watchman=false "$@" -t "$pat" >/tmp/tc.out 2>&1; then echo "TC-$id PASS jest -t '$pat'"; else echo "TC-$id FAIL jest -t '$pat'"; fi; }
t 2 "starts the 800 ms fade on the UI thread" tests/features/city-world.behavior
t 3 "six permanent slots" tests/features/home-screen.behavior
t 4 "release only" tests/features/home-screen.behavior
t 5 "three rapid retargets" tests/features/scene-transition-opacity.behavior
t 6 "stale mood" tests/features/scene-transition-opacity.behavior
t 8 "reduced motion swaps immediately" tests/features/city-world.behavior
npx tsc --noEmit >/dev/null 2>&1 && echo "TC-9a PASS tsc" || echo "TC-9a FAIL tsc"
npm test >/tmp/tc.out 2>&1 && echo "TC-9b PASS npm test" || echo "TC-9b FAIL npm test"
