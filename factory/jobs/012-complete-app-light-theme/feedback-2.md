# Feedback 2 — preserve contrast over the Home hero

Round-2 status-bar routing fixed light Explore/details, but live Expo Go showed Home's time and system icons dark over the dark city hero. Keep dark status icons on light routes. Set white status icons on Home and City World based on the actual focused tab/route, not the parent `(tabs)` segment. Add/adjust a regression test for Home-vs-Explore route resolution. Preserve all round-2 Map, theme, behavior and artwork changes. Run full checks; report simulator capture limitations accurately. No `npx expo run:ios`.
