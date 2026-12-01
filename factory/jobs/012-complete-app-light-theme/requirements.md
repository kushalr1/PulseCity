# Requirements — 012-complete-app-light-theme

## Problem
The app mixes dark legacy surfaces with the approved v2.3 light interface. The Low Tide place-detail page remains dark even when opened from light Explore, and the supplied v2.3 event-detail reference uses a light page surface. The user wants that light page treatment across the complete app.

## Expected behaviour
All screens use a consistent light app theme for page backgrounds, cards, controls, typography, navigation chrome, sheets, and modal surfaces, following `docs/specs/EXPLORE-EVENTS-DESIGN.md`, `docs/DESIGN.md`, the v2.3 reference assets, and the supplied light event-detail screenshot. Existing illustrations retain their artwork colors; controls and text over artwork remain legible. Preserve app behavior and data.

## Scope
Home, Explore and its states, All categories, Events and event details, Profile, place details (including Low Tide), Map, City World/Surprise, Saved, Notifications, Sign-in, and shared navigation, sheets, modals, cards, and controls. Cross-platform iOS and Android.

## Out of scope
New features, data changes, replacing illustrations, removing night-scene content, or changing navigation, search, filter, save, reminder, map, sign-in, or demo-data behavior.

## Acceptance criteria
- AC-1: Every route uses light page and shared UI surfaces consistent with the supplied v2.3 light reference; no route retains a dark surface solely from legacy global theme tokens.
- AC-2: Place details, including Low Tide Listening Room, use light page/content surfaces while retaining supplied artwork, demo labels, and readable overlay controls.
- AC-3: Event details use light page/content surfaces and retain the existing image-led event illustration and metadata layout.
- AC-4: City World/Surprise retain their supplied scene artwork in its original colors; surrounding chrome, controls, sheets, and modal content use light surfaces with accessible contrast.
- AC-5: Existing dark illustrations and image-led hero art remain visually intact; text/control contrast remains readable on both artwork and light surfaces.
- AC-6: Existing behavior for navigation, search, filters, saving, reminders, maps, sign-in/demo flows, and labels remains unchanged.
- AC-7: iOS and Android render the complete app light theme without clipped text, inaccessible contrast, or undersized touch targets.
- AC-8: Existing automated tests, TypeScript, lint, and Expo export pass; simulator captures show representative light screens and no legacy dark content pages.

## Assumptions and open questions
- Assumption: “complete app” means all app routes and shared chrome. The nighttime City World/Surprise illustrations remain night artwork, but their surrounding UI becomes light.
- Assumption: Existing v2.3 token values and page structure are authoritative; the supplied event-detail screenshot is a reference for content surfaces, not permission to redesign screen layouts.
- No blocking questions.
