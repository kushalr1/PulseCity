# Requirements — Explore light-theme match

## Problem

Explore currently uses a dark editorial header, listings note and count row. Its search and place cards do not match approved Explore prototype. The approved source is `docs/specs/EXPLORE-EVENTS-DESIGN.md` plus `design-refs/`.

## Expected behaviour

Render Explore default and results states in approved light style. Keep working route parameters, search, filters, saving, events-in-search, verified hospital constraints, Map and Surprise Me navigation, demo labels and place details. Use existing data and artwork.

## Scope

- Restyle Explore header, location control, search, category strip, popular searches, Collections and result list.
- Add prototype controls and visual treatments where absent, using existing navigation and location flows.
- Restyle Explore result cards while preserving any shared card callers.
- Record default and results states on iPhone 16e simulator.

## Out of scope

- Events, Profile and All categories implementation (queued in backlog as separate follow-up).
- Data, backend, authentication, map implementation, or new listings.
- Android visual QA.
- Changes to unrelated Task 9 reminder/auth work.

## Acceptance criteria

- AC-1: Explore default uses approved light canvas, header “Explore”, “Near Sector 29” location control, Surprise Me and Map actions, white search field with clear control, outlined icon category chips, Popular searches and illustrated Collections carousel.
- AC-2: Explore results retain header/search/category controls, show focused teal search outline, hide Popular searches and Collections, and display approved white horizontal result cards with image, name, category/area, supported approximate distance/features, and bookmark.
- AC-3: Search, clear, category selection, popular-search taps, route query/focus parameters, and query carry into Map or Events continue to work; category selection starts a fresh query as currently specified.
- AC-4: Surprise Me, Map, area picker, place detail and event-result actions navigate to their existing destinations and retain current behavior.
- AC-5: Saves still toggle and persist. Hospital results retain verified real records, area/address verification label, no unverified distance/map pin, and hospital category-icon treatment.
- AC-6: Demo labels and honest-data rules remain. No unsupported prices, ratings, hours, addresses, availability or travel times appear.
- AC-7: Shared screen/card changes do not alter Home, Map, Saved, or other non-Explore surfaces; UI remains usable on iOS and Android.
- AC-8: `npm test`, `npx tsc --noEmit`, and `npm run lint` pass; iPhone 16e recordings for default and results are saved under `qa-recordings/`, with any remaining differences reported.
- AC-9: Tapping a collection shows only existing places whose IDs appear in that collection's `placeIds`; each result keeps existing save and detail behavior.
- AC-10: Collection results show a visible “Back to Explore” action that returns to default Explore. Search and category filters continue to narrow collection results without adding places outside the selected collection.

## Assumptions and open questions

- The approved spec resolves typography, palette, copy and layout. Existing location, map, Surprise Me, place detail and save flows remain authoritative for behavior.
- Existing dirty Task 9 work stays untouched. Factory board currently reports one failed and four manual Task 9 cases; any unchanged baseline failure must be reported separately, not silently attributed to this change.
- Collection place IDs are authoritative. Missing IDs produce no invented places; preserve the selected collection while query/category filters change.
- No blocking questions.
