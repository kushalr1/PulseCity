# Explore, Events, Profile and All categories — approved prototype

Reference: `design-refs/Screen Recording 2026-11-27 at 7.01.52 PM.mov` and `design-refs/stills/*.png`. Stills are 846×1510 px captures; measurements below use the 2× phone layout (390 pt content width) and are visual estimates. Match the references first. Reuse current tokens, fonts, icons, data and artwork. Do not add a new visual style.

## Shared visual rules

- Main canvas: `#EEF1F4` (light cool grey). Cards and search fields: `#FFFFFF`. Primary text: `#0E1726`; secondary text: `#4A5568`; subdued labels: `#667085`; borders: `#D3D8DF` or `#E3E6EB`; selected/active teal: `#0B7A69`; demo badge: `#FFF2D0` with `#785000` text.
- Use bundled Syne for screen titles and display headings. Use bundled Inter Tight for body, labels, chips, metadata and buttons. Keep the supplied glyph support for `₹`, `≈` and `·`. No system-font fallback.
- Screen title: Syne Bold, about 28 pt (Explore, Events, Profile); All categories uses Inter Tight Bold, about 20 pt. Section headings: Syne Bold, 20–22 pt. Body: Inter Tight 14–16 pt; metadata: 13–14 pt; category overlines: Inter Tight Semibold, 12 pt, uppercase with loose tracking.
- Keep 16 pt side insets, 8–12 pt between related controls, and 24–32 pt between sections. Primary cards use white fill, 1 pt light border, 20–24 pt radius and a soft shadow. Small icon tiles use 12–16 pt radius. Chips are 34–38 pt tall, fully rounded, with 12–16 pt horizontal padding. Selected chips use `#0E1726` fill and white text; unselected chips use white fill, `#D3D8DF` outline and `#4A5568` text.
- Keep 44 pt minimum touch targets. Use existing outline icon family and consistent 1.8–2 pt strokes. Bottom tabs and Demo data badge retain shared app treatment and existing labels.
- Do not add ratings, hours, prices, live-status claims, addresses or travel times. Render only data already present and allowed by `docs/DESIGN.md`; retain Demo data labels. Use existing illustrations, never stock photos.

## Explore — default

Section order: top header; location; search; category chips; Popular searches; Collections carousel; bottom tabs.

- Header: “Explore” left. Top-right has two 44 pt+ white raised square buttons: Surprise Me (existing sparkle/starburst icon) and Map (folded map outline). Title uses Syne Bold, about 28 pt. Location row below title: pin outline, exact text “Near Sector 29”, then downward chevron; Inter Tight Semibold, about 14 pt.
- Search field: x≈16 pt, width≈358 pt, height≈54 pt, white fill, 16 pt radius, `#D3D8DF` outline. Search icon left, placeholder exact “Pharmacy, kirana, coffee, salon...” in muted grey, clear `×` at right. Focused/results state changes outline to teal `#0B7A69` at about 2 pt. Keep current focus, keyboard, query carry and clear behavior.
- Category strip: horizontal scroll. “All” is selected black; visible outlined icon chips read “Pharmacy”, “Grocery”, and “Cafés”. Keep icons before labels and category order from existing data. Do not add categories to Home.
- “POPULAR SEARCHES” is an uppercase secondary overline. Show outlined white pill chips in this order: “pharmacy near me”, “kirana”, “coffee”, “phone repair”, “saloon”, “parks”. Keep exact prototype spelling.
- “Collections” uses Syne Bold, about 20 pt. Horizontal carousel of existing illustrated collection cards; cards are about 200 pt wide, tall portrait crop, 20 pt radius, cover artwork, with title text over lower artwork. Keep demo label where shown. Reuse existing collection content and illustrations.
- Do not show “Explore your city.”, yellow listings banner, or “32 PLACES”.

## Explore — results

Keep same header, location, search and category strip as default. Search has focused teal outline. Results scroll below the category row; the top controls remain visible as in the reference. Do not show Popular searches or Collections while result list is active.

- Result cards: white, full content width (about 358 pt), about 102 pt high, 10–12 pt gap, 20 pt radius, subtle border/shadow. 84×84 pt illustrated thumbnail left, 12 pt radius, cover. Text column starts 12 pt after image. Bookmark outline sits at upper right with 44 pt target.
- Name: Inter Tight Bold, about 16 pt, primary ink. Second line: “Category · Area”, 14 pt secondary. Metadata line uses pin + approximate distance `≈ {distance}` when data supports it; show `₹₹` only when existing data supplies a price band; then existing short feature text when present. Do not synthesize missing values.
- Reference examples: “Clay & Chai Studio”; “Things to do · Old Gurugram”; “≈ 2.7 km”; “Family-friendly”. “Mandi Fresh”; “Grocery · Old Gurugram”; “≈ 3.2 km”. “The Groom Room”; “Salons · Cyber City”; “≈ 3.2 km”; “Near metro”. These examples describe layout, not permission to add or alter records.
- Keep hospital-specific rules from `docs/DESIGN.md`: no distance or map pin without verified coordinates, show area, address verification label, and use category icon instead of invented imagery.

## Events

Section order: title/action; location; subtitle; date/filter chips; event-type chips; organizer note; Featured heading/card; event list; bottom tabs.

- Title: “Events” in Syne Bold, about 28 pt. Top-right white raised bookmark button (44 pt+). Location row: pin outline and exact text “Gurugram · Sector 29” with chevron. Subtitle exact “What’s on around the city · demo listings”.
- Date/filter row scrolls horizontally; chip labels in order: “Today”, “This weekend”, “Free”, “Under ₹500”. Keep chips white with grey outline and body text styling. Price filter is a filter label only; never invent an event price.
- Type row scrolls horizontally. “All types” selected dark; icon chips follow: “Music”, “Food”, “Workshop”, then existing types as available. Use music note, bowl/food and pencil/tool outline icons matching the reference.
- Organizer note exact: “Price and who it suits are organiser-listed in this demo.” Use secondary 13–14 pt text. Keep this honesty label visible above Featured.
- “Featured” heading uses Syne Bold, about 20 pt. Featured event is a wide image-led card, about 358 pt wide, 280–300 pt high, 22 pt radius. Use existing event illustration as cover. Place a white raised bookmark button at upper right. Overlay lower section with dark gradient/panel; show event type and supplied price filter tag in teal uppercase, event name in Syne Bold about 22 pt white, then calendar/date and location metadata in 13–14 pt white. Reference copy: “MUSIC · UNDER ₹500”, “Acoustic Evenings”, “Mon, 30 Nov · 8:00 PM”, “Low Tide Listening Room”. Use only actual supplied demo record values.
- Event list cards: white, about 358 pt wide and 78–82 pt high, 12–16 pt vertical gap, 20 pt radius, subtle border/shadow. Date tile left, about 52 pt square, pale grey rounded fill; month teal uppercase and day large dark. Middle column: event title 16 pt bold, date/time and supplied price/free label in one secondary row, venue/area below. Bookmark action on right. Reference list includes “Sunday Morning Run Club”, “Winter Birdwatching Morning”, “Heritage Sketch Walk” and “Board Game Marathon”; keep only records present in app data.
- Do not add a separate reminder control to the Events screen unless an approved state in the recording shows it. Preserve reminder scheduling through the existing supported event flow. Keep bookmark/save actions distinct from reminders.

## Profile — guest state

Section order: title; guest hero; saved-count tiles; YOUR STUFF; account rows; bottom tabs.

- Light `#EEF1F4` page, “Profile” in Syne Bold about 28 pt. The hero is the intentional dark exception: existing night-city artwork in a 358×184 pt card, 22 pt radius, cover crop, dark overlay for readable copy. Do not replace artwork or make whole screen dark.
- Hero copy exact: “Browsing as a guest”; “Everything works without an account. Sign in to post reviews and photos, and to keep saves across devices.” Use white/light lavender text. Actions: mint-filled “Sign in” and translucent outlined “Create account”, both pill-like with 44 pt+ height. Retain demo-only authentication behavior.
- Three equal white metric cards in a row, each about 113 pt wide × 95 pt high, 14 pt radius, thin border. Show count “0” and labels “Saved places”, “Saved events”, and “Reviews · 0 photos” with prototype line breaks. Counts use large Syne/Inter Tight bold; labels use 12–14 pt secondary.
- “YOUR STUFF” uppercase Inter Tight Semibold, 12 pt, tracking about 1.2. Two-row white group with rounded outer corners (18 pt) and divider. Rows: bookmark icon tile, “Saved places & events” / “0 items saved”; star icon tile, “My reviews & photos” / “None yet”; chevron at right. Keep current saved-item flow and counts.

## All categories

Section order: centered navigation title/back; grouped two-column category grid; provider note; bottom tabs.

- Light `#EEF1F4` background. Top row has back chevron left and centered “All categories” in Inter Tight Bold, about 20 pt. Keep bottom tabs visible.
- Category groups and order: “EVERYDAY”: Pharmacy, Grocery, Salons, Markets, Mobile repair. “FOOD & DRINK”: Cafés, Restaurants. “ACTIVE & OUTDOORS”: Gyms, Parks. “GOING OUT”: Clubs, Malls, Things to do. Use uppercase Inter Tight Semibold 12 pt with 1.2 tracking; 20–24 pt gap before each group.
- Two-column cards, each about 174 pt wide × 70 pt high, white fill, 18 pt radius, thin `#D3D8DF` border. Horizontal/vertical gap about 10 pt. Left icon tile 40 pt square, 12 pt radius, category-tinted pale fill and matching outline icon. Name 16 pt bold; count line 13 pt secondary, exact “{count} in demo”. Use only actual category counts.
- Preserve existing per-category icon and tint assignments. Prototype examples: Pharmacy green/mint; Grocery green; Salons pink; Markets orange; Mobile repair blue; Cafés warm brown; Restaurants red; Gyms coral; Parks green; Clubs purple; Malls blue; Things to do purple. Do not use these tints to introduce a new color system.
- Closing copy exact: “More categories (banks, hospitals, petrol, laundry...) arrive with the places data provider.” Keep it as secondary body text below last group. Keep existing destination behavior and health-category rules.

## Responsive and behavior notes

- Treat 390 pt as reference width. On narrower screens, preserve order, readable text and touch sizes; allow chip rows and category strips to scroll horizontally, and keep category grid two columns when cards remain usable. Avoid clipping labels or adding horizontal page scroll.
- Keep all current search, category/date filters, saving, reminder scheduling, Map handoff, demo labels and navigation behavior. This is a visual restyle only. Keep iOS and Android behavior aligned; use platform-safe-area handling and shared React Native components.
- Prototype captures show Explore default/results, Events top/list, Profile guest, and All categories top/scrolled. Match those captured states; do not infer unseen screens or add controls absent from the references.
