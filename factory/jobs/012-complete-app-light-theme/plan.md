Lane: express — shared theme migration across existing screens; no new service or data contract.
Stack: react-native
Skills: none
Size: L
Risk: none
Reviews: code, tests
Design: none
Platform: iOS simulator available; Android device capture may be manual

## Root cause
The app still exposes legacy dark compatibility values from `src/constants/theme.ts` while the approved light tokens already live in `src/shared/design-system/tokens.ts`. Feature screens and overlays directly use both token families, so applying light only to the recently restyled tabs leaves place details, City World, Map, and shared UI dark.

## Files to change
- `src/shared/design-system/tokens.ts` — authoritative app-wide light token values and compatibility mapping.
- `src/constants/theme.ts`, `src/global.css` — align legacy exports and root backgrounds with light tokens.
- `src/app/**` — route-level status/navigation/screen surfaces and modal defaults.
- `src/features/**/presentation/**`, `src/components/**` — migrate hard-coded legacy dark surfaces and text/control colors to shared light tokens while retaining art canvases.
- `tests/**` — assert shared light tokens and representative screens/routes, plus preserve behavior.
- `qa-recordings/` — requested iPhone 16e Expo Go captures for representative routes.

## Approach per criterion
- AC-1: Audit token usages through `src/constants/theme.ts` and screen presentation files; switch app chrome/content surfaces to one light token palette, including root and bottom navigation.
- AC-2–3: Restyle place and event detail content/panels and controls with light tokens; retain supplied image assets, copy, actions, and metadata.
- AC-4–5: Keep scene/art components' source colors intact. Change surrounding panels/controls and use explicit contrast treatment over art instead of recoloring scene assets.
- AC-6: Make presentation-only changes; run existing interaction tests across routes.
- AC-7: Keep platform-safe-area/layout/touch sizing; inspect iPhone captures and type/lint/export checks.
- AC-8: Run `npm test -- --runInBand --watchman=false`, `npx tsc --noEmit`, `npm run lint`, and `npx expo export`; record representative screens from Expo Go with `xcrun simctl io booted recordVideo`.

## Testing approach
Use existing Jest/RNTL suites and add focused presentation assertions only where gaps exist. Capture Home, Explore, place details, Events/event details, Profile, Map, City World/Surprise, Saved, and shared sheets on iPhone 16e. Compare page surfaces to the supplied reference and verify illustrations remain untouched. Android checks use existing export plus emulator/device if available.
