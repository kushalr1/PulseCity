# Requirements — 011-events-profile-all-categories

## Problem

Events and Profile currently render earlier layouts rather than the approved light prototype. Home's Everyday essentials “All” action currently opens Explore; the approved All categories screen is not implemented as a route. The approved source is `docs/specs/EXPLORE-EVENTS-DESIGN.md` and `design-refs/`.

## Expected behaviour

Restyle Events and the guest Profile state to match their approved stills. Add the approved All categories screen, linked from Home's “All” action, and preserve existing event, reminder, profile, save, settings, and category destination behavior. Keep all demo data clearly labelled and use only supplied values.

## Scope

- Events light screen: title/bookmark, location and demo subtitle, horizontally scrolling date and type chips, organiser note, Featured card, and event list. Reminder action remains only where existing supported event flows require it; do not invent a control absent from the prototype.
- Profile light screen: approved guest hero, live saved/review metrics, “YOUR STUFF” rows and existing guest/demo sign-in behavior.
- All categories light screen: approved grouped two-column grid, data-derived counts, back action and bottom tabs. Home “All” opens this screen; tapping a category hands off to Explore with that existing category. Include the prototype footer only if it remains truthful against supported categories.
- Clubs is a standalone `club` category in “GOING OUT”, ordered before Malls and Things to do. It uses the “Clubs” label, 24 px music-note outline icon with 1.75 stroke, `#7A3FC2` tint, and a 44×44 px icon tile with 14 px radius and 10% tint fill. Card: 18 px radius, 14 px padding, 12 px icon/text gap, 1 px inset line, pressed scale .97. Group heading: 12.5 px / 650, uppercase, .1em tracking, `--ink-3`, margins 24/20/8. Grid has 2 columns, 10 px gap, 16 px side margin.
- Add exactly one demo place: id `low-tide`, name “Low Tide Listening Room”, category `club`, area `cyber`, kind `demo`, moods `social` and `chill`, description “A low-lit listening bar with vinyl sets and conversation-level volume.”, best for “Date night” and “Music”, vibe “Moody” and “Intimate”, address “Demo address · Cyber City”, price level 3, tag `metro`; position is dx .004 / dy .004 from Cyber City center (28.4950, 77.0890). Use supplied City/Winter Low Tide illustrations if present.
- Search synonyms for Clubs: club, clubs, bar, bars, nightlife, live music. Selecting Clubs in All categories or Explore opens Explore filtered to `club`.
- Preserve existing v2.3 references when present: Acoustic Evenings at `low-tide` / “Low Tide (demo)”, `laptop-band` collection, Surprise Me fun pool inclusion, and “Tonight?” club share text.
- Reuse existing tokens, artwork, components, records, and navigation patterns; support iOS and Android.

## Out of scope

- Explore redesign or changes to Map, Home content, event data, reminder scheduling semantics, auth, persistence schemas, or backend/provider integration.
- Fabricating ratings, availability, prices, addresses, hours, live status, travel times, category counts, or event details.
- Altering unrelated Task 9 reminder recovery behavior. Existing failing reminder tests must remain separately attributed unless this change causes a new failure.

## Acceptance criteria

- AC-1: Events matches the approved light layout and wording/order for header, location, subtitle, date filters, type filters with icons, organiser note, Featured card, event list, and demo badge.
- AC-2: Events search/query handoff, date/type filtering, bookmark state, notifications navigation, reminder scheduling and feedback continue to work without changing their existing business rules.
- AC-3: Guest Profile matches the approved light layout, including guest hero copy/actions, saved-count tiles, YOUR STUFF rows, and Demo data badge.
- AC-4: Profile counts reflect current saved place/event state and existing demo review/photo state; sign-in, appearance, notifications, saved-items, and sign-out behavior remain usable where present.
- AC-5: Home's “All” action opens the approved All categories screen; its back action returns to Home.
- AC-6: All categories shows the approved groups and order with two columns, icons/tints and actual “{count} in demo” values. Clubs appears once before Malls and Things to do and displays “1 in demo”.
- AC-7: Selecting a category opens Explore with that category selected, retaining current Explore behavior and health-category restrictions. Clubs passes `club` and its search aliases match the specified phrases.
- AC-8: Layout remains legible and operable on iOS and Android, with horizontally scrollable chip rows, two-column category grid, and 44 pt minimum touch targets.
- AC-9: Existing Explore and Home category shortcuts do not regress.
- AC-10: All screen copy and data remain honest: demo labels are visible; prices and event facts come only from current records; no unverified factual fields are added.
- AC-11: The Low Tide record matches the supplied v2.3 fields and only one Clubs record contributes to the displayed count. Supplied illustrations are reused when available.
- AC-12: Existing Acoustic Evenings, laptop-band, Surprise Me and Tonight? references to Low Tide/Clubs are preserved or implemented when the corresponding v2.3 references exist; unrelated collection, event, suggestion and share behavior remains intact.

## Assumptions and open questions

- The approved Home still's top-right “All” action is the entry to All categories; the prototype All categories back chevron returns to Home.
- Selecting a category from All categories should use the current Home shortcut destination (Explore with the selected category).
- The accepted 010/009 job states do not waive the requirement to report existing unrelated reminder-suite failures and visual differences accurately.
- The prototype footer says hospitals are forthcoming, while `docs/DESIGN.md` already defines supported health categories. To avoid contradiction, omit that footer copy; do not claim existing health categories are upcoming or invent replacement copy.
- No blocking questions.
