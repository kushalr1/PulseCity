# Tester log — Task 8 round 2

- Automated checks: `npm test -- --runInBand --watchman=false` passed (22 suites / 139 tests); `npx tsc --noEmit` passed; `npm run lint` passed.
- Reviewed three WhatsApp clips (17.107s category, 23.665s pinch, 10.417s tab return) and the 89.4s map recording. TC-9–TC-13 and TC-18 visibly proven.
- Owner confirms TC-14 works manually on iPhone and Apple Maps handoff is correct for Sector 29 Market and Leisure Valley Park only (TC-17).
- TC-15 passes source/data review: Hospitals filtered before marker render; verified hospital records have no coordinates and are Explore-only.
- TC-16 passes helper/unit-test and source call-site review: landmark 16, area 14. Exact rendered zoom was not independently measured.
- Remaining limits: no owner/video proof for directions to other landmarks; Android is deferred.
