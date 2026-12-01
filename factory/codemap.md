# PulseCity code map
Generated from source by grep (2026-11-26). Expo Router + React Native, TypeScript. No backend, no API server, no database, no stored procedures.
Layout: src/app (routes) -> src/features/<feature>/{domain,application,presentation} -> src/providers (context state) -> src/data (mock/static data).

## Layers
- Root layout / provider tree: src/app/_layout.tsx:27 (AppBootstrapProvider :42, CityWorldMoodProvider :43, PlacesProvider :69, Stack screens :73-77)
- Tabs: src/app/(tabs)/_layout.tsx:23 (Tabs.Screen index/explore/map/events/profile :41-45)
- Providers: app-bootstrap-provider.tsx:22 (useAppBootstrap :97; AsyncStorage read :36, write :80); app-bootstrap.ts:33 (hydration logic, merge :71/:91); places-provider.tsx:22 (usePlaces :70); city-world-mood-provider.tsx:33 (MOOD_TRANSITION_MS :6, useCityWorldMood :88)
- Repository: src/features/places/application/place-repository.ts:4 (interface) -> src/data/mock-place-repository.ts:65 (mockPlaces :36)
- Storage schema: src/features/storage/storage-schema.ts:15 (StoredAppState, decode :33, resolveSavedPlace :50)
- Design tokens: src/shared/design-system/tokens.ts:2; src/constants/theme.ts:5

## Screens (Route -> View -> logic/state)
- Home: src/app/(tabs)/index.tsx:6 -> features/home/presentation/home-screen.tsx:61
  - Logic: home/application/home-place-selection.ts:5-47, home-surface-visibility.ts:1, scene-readiness.ts:1
  - Scenes: presentation/city-scene.tsx:141, winter-city-scene.tsx:28, scene-transition-layer.tsx:12, use-scene-transition-progress-log.ts:34
  - Scene registry/assets: home/scene-registry.ts:8, scene-assets-v2.ts:8, scene-preloader.ts:17 (preloadHomeMoodSets :53, preloadFullMoodSets :99)
  - Mood crossfade math: application/scene-transition-opacity.ts:7-38
  - Window lights: presentation/window-lights-canvas.tsx:62, window-light-shader.ts:1, application/window-light-transition.ts:1-82, window-light-placement.ts:5, window-light-debug-mode.ts:5, home/window-light-assets.ts:12
  - Domain: home/domain/home-events.ts:12, home-collections.ts:12
- City World (fullScreenModal): src/app/city-world.tsx:4 -> features/city-world/presentation/city-world-screen.tsx:58
  - Logic: city-world/application/city-world-logic.ts:6-75; assets city-world/full-scene-assets.ts:6
- Explore: src/app/(tabs)/explore.tsx:5 -> places/presentation/explore-screen.tsx:21; search places/application/explore-search.ts:5, hospital-search.ts:9, hospital-directions.ts:3; data src/data/verified-hospitals.ts:4
- Place details: src/app/place/[id].tsx:5 -> places/presentation/place-details-screen.tsx:18
- Saved: src/app/saved.tsx:5 -> places/presentation/saved-screen.tsx:16
- Map: src/app/(tabs)/map.tsx -> features/map/presentation/map-discovery-screen.tsx; zoom helpers features/map/application/map-zoom.ts; camera retention features/map/application/map-camera-state.ts; OSM UrlTile + attribution in MapDiscoveryScreen
- Events / Profile: placeholders src/app/(tabs)/events.tsx:3, profile.tsx:3 (components/ui/feature-placeholder.tsx:10); dev route src/app/map-test.tsx:8
- Location: features/location/current-location.ts:16, area-picker-sheet.tsx:18, area-options.ts:6, distance-label.ts:3
- Weather (only network call): features/weather/weather-service.ts:23 (AsyncStorage cache :17-18), weather-cache.ts:10, weather-chip.tsx:9

## Shared UI
components/ui: app-text.tsx:28, empty-state.tsx:6, save-button.tsx:5, category-chip.tsx:6, section-heading.tsx:5, eyebrow.tsx:5, collapsible.tsx:11; layout components/layout/app-screen.tsx:9; places/presentation/place-card.tsx:10, place-illustration.tsx:26

## Tests
jest: tests/features/*.behavior.test.tsx (e.g. home-screen, city-world, scene-transition-opacity, window-light-transition), tests/*.behavior.test.tsx; mocks tests/mocks/{skiaMock,windowLightsCanvasMock,assetMock,styleMock}.js; node --test tests/navigation/*.mjs, tests/design-system/design-tokens.test.mjs

## Reference implementations
- New screen/route: src/app/saved.tsx:5 -> src/features/places/presentation/saved-screen.tsx:16, registered at src/app/_layout.tsx:74
- New external call with cache: src/features/weather/weather-service.ts:23
- New persisted setting: src/features/storage/storage-schema.ts:15 + src/providers/app-bootstrap-provider.tsx:80
- New context state: src/providers/city-world-mood-provider.tsx:33
- New pure logic + test: src/features/home/application/scene-transition-opacity.ts:7 with tests/features/scene-transition-opacity.behavior.test.tsx
- SP call / DB: none exist in this repo
- tests/features/scene-focus-pause.behavior.test.tsx — CityScene/WinterCityScene blur pause + refocus resume tests (job 001)
- src/features/home/presentation/home-screen.tsx — focus via useFocusEffect; scene pause deferred 450 ms after blur (job 001)
- src/features/home/application/qa-mood-script.ts — QA timed mood scripts (__DEV__ || EXPO_PUBLIC_QA_MOOD=1) (job 002)
- src/providers/city-world-mood-provider.tsx — Home mood fade starts on UI thread in press handler; targetMood shared value (job 002)
- src/features/home/presentation/city-scene.tsx — one permanent slot per mood (6), memoised CitySceneLayers (job 002)
- src/features/map/application/map-zoom.ts — radius-fit zoom, min/max clamps, landmark 16 and area 14 targets (job 008)
- src/features/map/application/map-camera-state.ts — preserves last completed map region across tab switches (job 008)
- src/features/map/presentation/map-discovery-screen.tsx — OSM map, place markers, category/search controls, selection sheet, directions (job 008)
- src/shared/design-system/tokens.ts — authoritative light app palette; legacy compatibility exports in src/constants/theme.ts resolve to light tokens (job 012)
- src/shared/design-system/status-bar.ts — focused-route status bar policy; Home/City World route wrappers keep white icons over dark artwork, light routes use dark icons (job 012)
- src/features/map/application/map-appearance.ts — light native map appearance and fallback canvas (job 012)
- src/features/places/presentation/place-details-screen.tsx — light place-detail content with artwork/badges retained (job 012)
