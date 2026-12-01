# Feedback 4 — All categories route still fails at runtime

Round 3 moves All categories to root Stack and export discovers `/all-categories`, but runtime acceptance still fails. On booted iPhone 16e with Expo Go, opening `exp://127.0.0.1:8081/--/all-categories` showed a fully blank white screen after 3 seconds; another screenshot 3 seconds later showed Home again. No redbox was visible. The Home control remains visible and is not covered by QA gear.

Do not mark AC-5/P0 fixed from static route metadata or a component-only test. Find a runtime route/navigation solution and verify actual Home All tap → visible All categories header/groups/counts → Clubs → Explore Clubs/Low Tide. Add an integration regression test that exercises route registration and callbacks, not only `AllCategoriesScreen` in isolation. Keep the successful round-3 changes: collection → category clears collection; approved event labels/data/art; Profile city art; map-pin icons. Keep reminder service unchanged.

Expo Go on port 8083 returned “Could not connect to the server”; port 8081 serves the currently displayed Home bundle. Use `npx expo start` and booted iPhone 16e. Record only valid journeys with `xcrun simctl io booted recordVideo`; sampled `task-011-r3-all-categories.mp4` frames show Home only, so that video is not valid All-category evidence. Do not use `npx expo run:ios`.
